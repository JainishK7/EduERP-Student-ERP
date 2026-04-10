import { Request, Response, NextFunction } from 'express';
import { Fee }     from '../models/Fee.model';
import { Student } from '../models/Student.model';
import { sendSuccess, sendError, sendPaginated } from '../utils/response';

// ── GET /api/fees  (admin) ────────────────────────────────────────────────────
export async function getAllFees(
  req: Request, res: Response, next: NextFunction,
): Promise<void> {
  try {
    const page     = Math.max(1, parseInt(req.query.page  as string) || 1);
    const limit    = Math.max(1, parseInt(req.query.limit as string) || 50);
    const skip     = (page - 1) * limit;
    const status   = req.query.status   as string | undefined;
    const feeType  = req.query.feeType  as string | undefined;
    const semester = req.query.semester as string | undefined;
    const search   = (req.query.search  as string)?.trim() ?? '';

    // Build student filter for search
    let studentIds: any[] | undefined;
    if (search) {
      const students = await Student.find({
        $or: [
          { name:      new RegExp(search, 'i') },
          { studentId: new RegExp(search, 'i') },
        ],
      }).select('_id');
      studentIds = students.map(s => s._id);
    }

    const filter: any = {};
    if (status)    filter.status   = status;
    if (feeType)   filter.feeType  = feeType;
    if (semester)  filter.semester = semester;
    if (studentIds) filter.student = { $in: studentIds };

    const [data, total] = await Promise.all([
      Fee.find(filter)
        .populate('student', 'studentId name department year status')
        .sort({ dueDate: 1, createdAt: -1 })
        .skip(skip).limit(limit),
      Fee.countDocuments(filter),
    ]);

    sendPaginated(res, data, total, page, limit);
  } catch (err) { next(err); }
}

// ── GET /api/fees/stats  (admin) ──────────────────────────────────────────────
export async function getFeeStats(
  req: Request, res: Response, next: NextFunction,
): Promise<void> {
  try {
    const semester = req.query.semester as string | undefined;
    const matchStage: any = semester ? { semester } : {};

    const [statusAgg, typeAgg, deptAgg] = await Promise.all([
      // Status breakdown
      Fee.aggregate([
        { $match: matchStage },
        { $group: { _id: '$status', count: { $sum: 1 }, totalAmount: { $sum: '$amount' }, paidAmount: { $sum: '$paidAmount' } } },
      ]),

      // Fee type breakdown
      Fee.aggregate([
        { $match: matchStage },
        { $group: { _id: '$feeType', count: { $sum: 1 }, totalAmount: { $sum: '$amount' }, paidAmount: { $sum: '$paidAmount' } } },
      ]),

      // Department breakdown (join with student)
      Fee.aggregate([
        { $match: matchStage },
        { $lookup: { from: 'students', localField: 'student', foreignField: '_id', as: 'studentDoc' } },
        { $unwind: '$studentDoc' },
        {
          $group: {
            _id:          '$studentDoc.department',
            totalAmount:  { $sum: '$amount' },
            paidAmount:   { $sum: '$paidAmount' },
            count:        { $sum: 1 },
          },
        },
        { $sort: { totalAmount: -1 } },
      ]),
    ]);

    // Totals
    const totalAmount   = statusAgg.reduce((s: number, g: any) => s + g.totalAmount, 0);
    const collectedAmount = statusAgg.reduce((s: number, g: any) => s + g.paidAmount, 0);
    const pendingAmount = totalAmount - collectedAmount;

    const statusMap: Record<string, any> = {};
    for (const g of statusAgg) statusMap[g._id] = g;

    sendSuccess(res, {
      totalAmount,
      collectedAmount,
      pendingAmount,
      collectionRate: totalAmount ? Math.round((collectedAmount / totalAmount) * 100) : 0,
      statusBreakdown: statusAgg.map((g: any) => ({
        status: g._id, count: g.count,
        totalAmount: g.totalAmount, paidAmount: g.paidAmount,
      })),
      feeTypeBreakdown: typeAgg.map((g: any) => ({
        feeType: g._id, count: g.count,
        totalAmount: g.totalAmount, paidAmount: g.paidAmount,
      })),
      deptBreakdown: deptAgg.map((g: any) => ({
        department:    g._id,
        shortName:     (g._id as string).split(' ')[0],
        totalAmount:   g.totalAmount,
        paidAmount:    g.paidAmount,
        collectionRate: g.totalAmount ? Math.round((g.paidAmount / g.totalAmount) * 100) : 0,
      })),
      overdueFees:  statusMap['Overdue']?.count  ?? 0,
      pendingFees:  statusMap['Pending']?.count  ?? 0,
      partialFees:  statusMap['Partial']?.count  ?? 0,
      paidFees:     statusMap['Paid']?.count     ?? 0,
    });
  } catch (err) { next(err); }
}

// ── GET /api/fees/my  (student) ───────────────────────────────────────────────
export async function getMyFees(
  req: Request, res: Response, next: NextFunction,
): Promise<void> {
  try {
    const student = await Student.findOne({ user: req.user!._id });
    if (!student) { sendSuccess(res, { fees: [], stats: {} }); return; }

    const fees = await Fee.find({ student: student._id })
      .sort({ dueDate: 1, feeType: 1 });

    const totalAmount     = fees.reduce((s, f) => s + f.amount, 0);
    const collectedAmount = fees.reduce((s, f) => s + f.paidAmount, 0);
    const pendingAmount   = totalAmount - collectedAmount;

    sendSuccess(res, {
      fees,
      stats: {
        totalAmount,
        collectedAmount,
        pendingAmount,
        overdueFees:  fees.filter(f => f.status === 'Overdue').length,
        pendingFees:  fees.filter(f => f.status === 'Pending').length,
        partialFees:  fees.filter(f => f.status === 'Partial').length,
        paidFees:     fees.filter(f => f.status === 'Paid').length,
      },
    });
  } catch (err) { next(err); }
}

// ── GET /api/fees/student/:studentId  (admin/professor) ───────────────────────
export async function getFeesByStudent(
  req: Request, res: Response, next: NextFunction,
): Promise<void> {
  try {
    const fees = await Fee.find({ student: req.params.studentId })
      .sort({ dueDate: 1, feeType: 1 });
    sendSuccess(res, fees);
  } catch (err) { next(err); }
}

// ── POST /api/fees  (admin) ───────────────────────────────────────────────────
export async function createFee(
  req: Request, res: Response, next: NextFunction,
): Promise<void> {
  try {
    const fee = await Fee.create(req.body);
    const populated = await fee.populate('student', 'studentId name department');
    sendSuccess(res, populated, 'Fee record created.', 201);
  } catch (err: any) {
    if (err.code === 11000) {
      sendError(res, 'A fee record already exists for this student, semester, and fee type.', 409);
      return;
    }
    next(err);
  }
}

// ── PUT /api/fees/:id  (admin) ────────────────────────────────────────────────
export async function updateFee(
  req: Request, res: Response, next: NextFunction,
): Promise<void> {
  try {
    const fee = await Fee.findByIdAndUpdate(
      req.params.id, req.body, { new: true, runValidators: true },
    ).populate('student', 'studentId name department');
    if (!fee) { sendError(res, 'Fee record not found.', 404); return; }
    sendSuccess(res, fee, 'Fee record updated.');
  } catch (err) { next(err); }
}

// ── DELETE /api/fees/:id  (admin) ─────────────────────────────────────────────
export async function deleteFee(
  req: Request, res: Response, next: NextFunction,
): Promise<void> {
  try {
    const fee = await Fee.findByIdAndDelete(req.params.id);
    if (!fee) { sendError(res, 'Fee record not found.', 404); return; }
    sendSuccess(res, null, 'Fee record deleted.');
  } catch (err) { next(err); }
}
