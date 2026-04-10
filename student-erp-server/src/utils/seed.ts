/**
 * Bulletproof seed — all hooks handled manually, no insertMany for anything
 * that needs pre-save processing.
 * Run: npm run seed
 */
import mongoose from 'mongoose';
import bcrypt   from 'bcryptjs';
import { connectDB }   from '../config/db';
import { User }        from '../models/User.model';
import { Student }     from '../models/Student.model';
import { Course }      from '../models/Course.model';
import { Attendance }  from '../models/Attendance.model';
import { Grade }       from '../models/Grade.model';
import { Notice }      from '../models/Notice.model';
import { Settings }    from '../models/Settings.model';
import { Enrollment }  from '../models/Enrollment.model';
import { Timetable }  from '../models/Timetable.model';
import { Fee }        from '../models/Fee.model';

// ── helpers ───────────────────────────────────────────────────────────────────
const fn  = (name: string) => name.split(' ')[0].toLowerCase();
const GP: Record<string,number> = { 'A+':10,'A':9,'B+':8,'B':7,'C+':6,'C':5,'D':4,'F':0 };
const semByYear: Record<number,{cur:string;prev:string}> = {
  1:{cur:'Semester II',   prev:'Semester I'   },
  2:{cur:'Semester IV',   prev:'Semester III' },
  3:{cur:'Semester VI',   prev:'Semester V'   },
  4:{cur:'Semester VIII', prev:'Semester VII' },
};

// ── student master list ───────────────────────────────────────────────────────
interface SD { id:string; name:string; email:string; dept:string; year:number; cgpa:number; status:string }
const STUDENTS: SD[] = [
  // Computer Science — CS01/CS06/CS07/CS08 have specially crafted data
  {id:'CS01',name:'Aarav Shah',    email:'aarav@edu.in',      dept:'Computer Science',      year:2,cgpa:9.8,status:'Active'},
  {id:'CS02',name:'Rohan Patel',   email:'rohan@edu.in',      dept:'Computer Science',      year:1,cgpa:9.1,status:'Active'},
  {id:'CS03',name:'Vivaan Mehta',  email:'vivaan@edu.in',     dept:'Computer Science',      year:3,cgpa:8.3,status:'Active'},
  {id:'CS04',name:'Arjun Sharma',  email:'arjun@edu.in',      dept:'Computer Science',      year:2,cgpa:7.8,status:'Active'},
  {id:'CS05',name:'Ishaan Gupta',  email:'ishaan@edu.in',     dept:'Computer Science',      year:4,cgpa:8.9,status:'Active'},
  {id:'CS06',name:'Kabir Nair',    email:'kabir@edu.in',      dept:'Computer Science',      year:1,cgpa:8.6,status:'Active'},
  {id:'CS07',name:'Dev Malhotra',  email:'dev@edu.in',        dept:'Computer Science',      year:3,cgpa:6.9,status:'Active'},
  {id:'CS08',name:'Reyansh Joshi', email:'reyansh@edu.in',    dept:'Computer Science',      year:2,cgpa:5.4,status:'Inactive'},
  {id:'CS09',name:'Atharv Singh',  email:'atharv@edu.in',     dept:'Computer Science',      year:4,cgpa:8.6,status:'Active'},
  {id:'CS10',name:'Vihaan Kumar',  email:'vihaan@edu.in',     dept:'Computer Science',      year:1,cgpa:7.9,status:'Active'},
  // Electronics
  {id:'EC01',name:'Priya Mehta',   email:'priya@edu.in',      dept:'Electronics',           year:3,cgpa:7.9,status:'Active'},
  {id:'EC02',name:'Ananya Reddy',  email:'ananya@edu.in',     dept:'Electronics',           year:2,cgpa:8.4,status:'Active'},
  {id:'EC03',name:'Diya Iyer',     email:'diya@edu.in',       dept:'Electronics',           year:1,cgpa:9.0,status:'Active'},
  {id:'EC04',name:'Saanvi Pillai', email:'saanvi@edu.in',     dept:'Electronics',           year:4,cgpa:7.6,status:'Active'},
  {id:'EC05',name:'Riya Krishnan', email:'riya@edu.in',       dept:'Electronics',           year:3,cgpa:8.2,status:'Active'},
  {id:'EC06',name:'Kavya Rao',     email:'kavya@edu.in',      dept:'Electronics',           year:2,cgpa:8.8,status:'Active'},
  {id:'EC07',name:'Aisha Menon',   email:'aisha@edu.in',      dept:'Electronics',           year:1,cgpa:9.2,status:'Active'},
  {id:'EC08',name:'Zara Verma',    email:'zara@edu.in',       dept:'Electronics',           year:4,cgpa:7.3,status:'Inactive'},
  {id:'EC09',name:'Meera Das',     email:'meera@edu.in',      dept:'Electronics',           year:2,cgpa:8.0,status:'Active'},
  {id:'EC10',name:'Pooja Nair',    email:'pooja@edu.in',      dept:'Electronics',           year:3,cgpa:8.5,status:'Active'},
  // Mechanical
  {id:'ME01',name:'Sneha Joshi',   email:'sneha@edu.in',      dept:'Mechanical',            year:4,cgpa:8.2,status:'Active'},
  {id:'ME02',name:'Aarohi Desai',  email:'aarohi@edu.in',     dept:'Mechanical',            year:2,cgpa:7.7,status:'Active'},
  {id:'ME03',name:'Tanvi Patil',   email:'tanvi@edu.in',      dept:'Mechanical',            year:3,cgpa:8.6,status:'Active'},
  {id:'ME04',name:'Nisha Sharma',  email:'nisha@edu.in',      dept:'Mechanical',            year:1,cgpa:9.1,status:'Active'},
  {id:'ME05',name:'Bhumi Jain',    email:'bhumi@edu.in',      dept:'Mechanical',            year:4,cgpa:7.4,status:'Inactive'},
  {id:'ME06',name:'Arnav Kulkarni',email:'arnav@edu.in',      dept:'Mechanical',            year:2,cgpa:8.3,status:'Active'},
  {id:'ME07',name:'Raj Thakur',    email:'raj@edu.in',        dept:'Mechanical',            year:3,cgpa:7.8,status:'Active'},
  {id:'ME08',name:'Siddharth Bose',email:'siddharth@edu.in',  dept:'Mechanical',            year:1,cgpa:8.9,status:'Active'},
  {id:'ME09',name:'Parth Modi',    email:'parth@edu.in',      dept:'Mechanical',            year:4,cgpa:8.0,status:'Active'},
  {id:'ME10',name:'Karan Patel',   email:'karan@edu.in',      dept:'Mechanical',            year:2,cgpa:7.6,status:'Active'},
  // Civil
  {id:'CV01',name:'Yatharth Kapoor',    email:'yatharth@edu.in',   dept:'Civil',            year:2,cgpa:7.5,status:'Active'},
  {id:'CV02',name:'Ritik Agarwal', email:'ritik@edu.in',      dept:'Civil',                 year:3,cgpa:8.1,status:'Active'},
  {id:'CV03',name:'Yash Pandey',   email:'yash@edu.in',       dept:'Civil',                 year:1,cgpa:8.7,status:'Active'},
  {id:'CV04',name:'Harsh Mishra',  email:'harsh@edu.in',      dept:'Civil',                 year:4,cgpa:7.2,status:'Inactive'},
  {id:'CV05',name:'Nikhil Dubey',  email:'nikhil@edu.in',     dept:'Civil',                 year:2,cgpa:8.4,status:'Active'},
  {id:'CV06',name:'Mohit Tiwari',  email:'mohit@edu.in',      dept:'Civil',                 year:3,cgpa:7.9,status:'Active'},
  {id:'CV07',name:'Ayush Bajpai',  email:'ayush@edu.in',      dept:'Civil',                 year:1,cgpa:9.0,status:'Active'},
  {id:'CV08',name:'Shivam Yadav',  email:'shivam@edu.in',     dept:'Civil',                 year:4,cgpa:7.6,status:'Active'},
  {id:'CV09',name:'Gaurav Saxena', email:'gaurav@edu.in',     dept:'Civil',                 year:2,cgpa:8.3,status:'Active'},
  {id:'CV10',name:'Pranav Tripathi',email:'pranav@edu.in',    dept:'Civil',                 year:3,cgpa:8.0,status:'Active'},
  // Information Technology
  {id:'IT01',name:'Riyan Agarwal',  email:'riyan@edu.in',     dept:'Information Technology',year:2,cgpa:8.5,status:'Active'},
  {id:'IT02',name:'Simran Bhatia', email:'simran@edu.in',     dept:'Information Technology',year:3,cgpa:7.8,status:'Active'},
  {id:'IT03',name:'Tanya Chopra',  email:'tanya@edu.in',      dept:'Information Technology',year:1,cgpa:9.2,status:'Active'},
  {id:'IT04',name:'Nidhi Arora',   email:'nidhi@edu.in',      dept:'Information Technology',year:4,cgpa:7.4,status:'Inactive'},
  {id:'IT05',name:'Pallavi Saxena',email:'pallavi@edu.in',    dept:'Information Technology',year:2,cgpa:8.8,status:'Active'},
  {id:'IT06',name:'Sakshi Jain',   email:'sakshi@edu.in',     dept:'Information Technology',year:3,cgpa:8.1,status:'Active'},
  {id:'IT07',name:'Divya Gupta',   email:'divya@edu.in',      dept:'Information Technology',year:1,cgpa:9.0,status:'Active'},
  {id:'IT08',name:'Mansi Verma',   email:'mansi@edu.in',      dept:'Information Technology',year:4,cgpa:7.7,status:'Active'},
  {id:'IT09',name:'Prachi Singh',  email:'prachi@edu.in',     dept:'Information Technology',year:2,cgpa:8.3,status:'Active'},
  {id:'IT10',name:'Komal Mishra',  email:'komal@edu.in',      dept:'Information Technology',year:3,cgpa:8.6,status:'Active'},
];

// ── special overrides for 4 varied CS students ────────────────────────────────
// CS01 Aarav Shah   → Star performer : A+ all, 100% attendance
// CS06 Kabir Nair   → Consistent good: A/B+,   90% attendance
// CS07 Dev Malhotra → Average        : B/C+,   72% attendance
// CS08 Reyansh Joshi→ Struggling     : C/D/F,  50% attendance
const SPECIAL: Record<string,{
  gradesCur: string[];
  gradesPrv: string[];
  attendance: ('Present'|'Absent'|'Late')[];
}> = {
  CS01: {
    gradesCur:  ['A+','A+','A+','A+','A+'],
    gradesPrv:  ['A+','A+','A','A+','A+'],
    attendance: ['Present','Present','Present','Present','Present',
                 'Present','Present','Present','Present','Present',
                 'Present','Present','Present','Present','Present',
                 'Present','Present','Present','Present','Present'],
  },
  CS06: {
    gradesCur:  ['A','A','B+','A','B+'],
    gradesPrv:  ['A+','A','A','B+','A'],
    attendance: ['Present','Present','Present','Present','Present',
                 'Present','Present','Present','Present','Present',
                 'Present','Present','Present','Present','Present',
                 'Present','Present','Absent','Present','Present'],
  },
  CS07: {
    gradesCur:  ['B','C+','B','C+','C'],
    gradesPrv:  ['B+','B','C+','B','C+'],
    attendance: ['Present','Present','Absent','Present','Present',
                 'Absent','Present','Present','Late','Present',
                 'Absent','Present','Present','Absent','Present',
                 'Present','Late','Present','Absent','Present'],
  },
  CS08: {
    gradesCur:  ['C','D','F','C','D'],
    gradesPrv:  ['C+','C','D','C+','C'],
    attendance: ['Present','Absent','Absent','Present','Absent',
                 'Absent','Present','Absent','Present','Absent',
                 'Absent','Present','Absent','Absent','Present',
                 'Absent','Present','Absent','Absent','Present'],
  },
};

// ── grade pools per student index (deterministic) ─────────────────────────────
const POOLS_CUR: string[][] = [
  ['A+','A+','A','A','B+'],  ['A','A','B+','A+','A'],
  ['A+','A','A+','B+','A'],  ['A','B+','A','A','B+'],
  ['B+','B+','A','B','B+'],  ['B+','B','B','A','B+'],
  ['B','B+','B','B','C+'],   ['C+','B','B+','C+','B'],
  ['B','C+','B','B+','C+'],  ['C+','C+','B','B','C'],
];
const POOLS_PRV: string[][] = [
  ['A','A+','B+','A','A'],   ['A+','A','A','B+','A'],
  ['A','B+','A','B+','B+'],  ['B+','A','B','B+','B+'],
  ['B+','B+','B+','B','A'],  ['B','B+','B+','B','B'],
  ['B','B','B+','C+','B'],   ['B','C+','B','B','C+'],
  ['C+','B','B','C+','B+'],  ['C','C+','B','B','C+'],
];

// ── attendance patterns (20 days) ─────────────────────────────────────────────
type AS = 'Present'|'Absent'|'Late';
const ATT: AS[][] = [
  ['Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present'],
  ['Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Absent'],
  ['Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Late','Present','Absent'],
  ['Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Absent','Absent','Present','Present'],
  ['Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Late','Absent','Present','Present','Present','Present'],
  ['Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Absent','Late','Present','Present','Absent','Present','Present'],
  ['Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Absent','Present','Late','Present','Present','Absent','Present','Present','Late','Present'],
  ['Present','Present','Present','Present','Present','Present','Present','Present','Absent','Absent','Present','Late','Present','Present','Present','Absent','Present','Present','Present','Present'],
  ['Present','Present','Present','Present','Present','Present','Present','Absent','Absent','Present','Late','Present','Present','Absent','Present','Present','Present','Present','Late','Present'],
  ['Present','Present','Present','Present','Present','Present','Absent','Absent','Present','Late','Present','Absent','Present','Present','Present','Late','Present','Absent','Present','Present'],
];

async function seed() {
  await connectDB();

  // ── wipe all ──────────────────────────────────────────────────────────────
  await Promise.all([
    User.deleteMany({}), Student.deleteMany({}), Course.deleteMany({}),
    Attendance.deleteMany({}), Grade.deleteMany({}), Notice.deleteMany({}),
    Settings.deleteMany({}), Enrollment.deleteMany({}),
    Timetable.deleteMany({}), Fee.deleteMany({}),
  ]);
  console.log('✓ Cleared all collections');

  // ── admin ─────────────────────────────────────────────────────────────────
  const admin = await User.create({
    name:'Admin User', username:'admin', email:'admin@edu.in',
    password:'admin123', role:'admin',
  });
  console.log('✓ Created admin user');

  // ── student users ─────────────────────────────────────────────────────────
  const userInsertDocs: any[] = [];
  for (const s of STUDENTS) {
    const pwd = await bcrypt.hash(`${fn(s.name)}123`, 10);
    userInsertDocs.push({
      name: s.name, username: fn(s.name),
      email: s.email, password: pwd, role: 'student',
    });
  }
  const createdUsers = await User.insertMany(userInsertDocs, { ordered: true });
  console.log(`✓ Created ${createdUsers.length} student users`);

  // ── students ──────────────────────────────────────────────────────────────
  const studentDocs: any[] = STUDENTS.map((s, i) => ({
    studentId: s.id, name: s.name, email: s.email,
    department: s.dept, year: s.year, cgpa: s.cgpa,
    status: s.status, user: createdUsers[i]._id,
  }));
  const createdStudents = await Student.insertMany(studentDocs, { ordered: true });
  console.log(`✓ Created ${createdStudents.length} students`);

  // ── courses ───────────────────────────────────────────────────────────────
  const COURSE_DEFS = [
    {courseId:'CS301',name:'Data Structures & Algorithms',department:'Computer Science',     credits:4,faculty:'Dr. Rajesh Sharma',   enrolledCount:45},
    {courseId:'CS302',name:'Operating Systems',           department:'Computer Science',     credits:4,faculty:'Prof. Suresh Gupta',  enrolledCount:38},
    {courseId:'CS303',name:'Database Management Systems', department:'Computer Science',     credits:3,faculty:'Dr. Anita Singh',     enrolledCount:41},
    {courseId:'CS304',name:'Computer Networks',           department:'Computer Science',     credits:3,faculty:'Prof. Vikram Nair',   enrolledCount:36},
    {courseId:'CS305',name:'Software Engineering',        department:'Computer Science',     credits:4,faculty:'Dr. Priya Mehta',     enrolledCount:40},
    {courseId:'EC201',name:'Digital Electronics',         department:'Electronics',          credits:3,faculty:'Dr. Suresh Patel',    enrolledCount:52},
    {courseId:'EC202',name:'Signal & Systems',            department:'Electronics',          credits:4,faculty:'Prof. Rekha Iyer',    enrolledCount:44},
    {courseId:'EC203',name:'Analog Circuits',             department:'Electronics',          credits:3,faculty:'Dr. Mohan Rao',       enrolledCount:40},
    {courseId:'EC204',name:'VLSI Design',                 department:'Electronics',          credits:4,faculty:'Prof. Sunita Das',    enrolledCount:35},
    {courseId:'EC205',name:'Embedded Systems',            department:'Electronics',          credits:3,faculty:'Dr. Anil Kumar',      enrolledCount:38},
    {courseId:'ME401',name:'Thermodynamics',              department:'Mechanical',           credits:4,faculty:'Prof. Ramesh Nair',   enrolledCount:30},
    {courseId:'ME402',name:'Fluid Mechanics',             department:'Mechanical',           credits:3,faculty:'Dr. Sanjay Kulkarni', enrolledCount:28},
    {courseId:'ME403',name:'Manufacturing Processes',     department:'Mechanical',           credits:4,faculty:'Prof. Deepak Joshi',  enrolledCount:32},
    {courseId:'ME404',name:'Machine Design',              department:'Mechanical',           credits:4,faculty:'Dr. Kavita Patil',    enrolledCount:27},
    {courseId:'ME405',name:'Heat Transfer',               department:'Mechanical',           credits:3,faculty:'Prof. Ajay Thakur',   enrolledCount:25},
    {courseId:'CV301',name:'Structural Analysis',         department:'Civil',                credits:4,faculty:'Prof. Dinesh Rao',    enrolledCount:32},
    {courseId:'CV302',name:'Geotechnical Engineering',    department:'Civil',                credits:3,faculty:'Dr. Meena Verma',     enrolledCount:29},
    {courseId:'CV303',name:'Fluid Mechanics & Hydraulics',department:'Civil',                credits:3,faculty:'Prof. Suman Jain',    enrolledCount:30},
    {courseId:'CV304',name:'Transportation Engineering',  department:'Civil',                credits:4,faculty:'Dr. Ravi Pandey',     enrolledCount:28},
    {courseId:'CV305',name:'Environmental Engineering',   department:'Civil',                credits:3,faculty:'Prof. Nita Sharma',   enrolledCount:26},
    {courseId:'IT301',name:'Web Technologies',            department:'Information Technology',credits:3,faculty:'Dr. Sita Krishnan',  enrolledCount:48},
    {courseId:'IT302',name:'Cloud Computing',             department:'Information Technology',credits:4,faculty:'Prof. Hari Bansal',   enrolledCount:42},
    {courseId:'IT303',name:'Cybersecurity Fundamentals',  department:'Information Technology',credits:3,faculty:'Dr. Geeta Arora',    enrolledCount:38},
    {courseId:'IT304',name:'Machine Learning Basics',     department:'Information Technology',credits:4,faculty:'Prof. Ritu Singh',    enrolledCount:40},
    {courseId:'IT305',name:'Mobile App Development',      department:'Information Technology',credits:3,faculty:'Dr. Pooja Saxena',   enrolledCount:35},
  ];
  const createdCourses = await Course.insertMany(COURSE_DEFS, { ordered: true });
  console.log(`✓ Created ${createdCourses.length} courses`);

  // ── professor users (one per unique faculty member) ───────────────────────
  // username = "prof_" + first name lowercase (avoids all conflicts with students)
  // password = first name lowercase + "123"
  const profFaculty = [
    {fullName:'Dr. Rajesh Sharma',   username:'prof_rajesh',  firstName:'rajesh'},
    {fullName:'Prof. Suresh Gupta',  username:'prof_suresh_g',firstName:'suresh'},
    {fullName:'Dr. Anita Singh',     username:'prof_anita',   firstName:'anita'},
    {fullName:'Prof. Vikram Nair',   username:'prof_vikram',  firstName:'vikram'},
    {fullName:'Dr. Priya Mehta',     username:'prof_priya',   firstName:'priya'},
    {fullName:'Dr. Suresh Patel',    username:'prof_suresh_p',firstName:'suresh'},
    {fullName:'Prof. Rekha Iyer',    username:'prof_rekha',   firstName:'rekha'},
    {fullName:'Dr. Mohan Rao',       username:'prof_mohan',   firstName:'mohan'},
    {fullName:'Prof. Sunita Das',    username:'prof_sunita',  firstName:'sunita'},
    {fullName:'Dr. Anil Kumar',      username:'prof_anil',    firstName:'anil'},
    {fullName:'Prof. Ramesh Nair',   username:'prof_ramesh',  firstName:'ramesh'},
    {fullName:'Dr. Sanjay Kulkarni', username:'prof_sanjay',  firstName:'sanjay'},
    {fullName:'Prof. Deepak Joshi',  username:'prof_deepak',  firstName:'deepak'},
    {fullName:'Dr. Kavita Patil',    username:'prof_kavita',  firstName:'kavita'},
    {fullName:'Prof. Ajay Thakur',   username:'prof_ajay',    firstName:'ajay'},
    {fullName:'Prof. Dinesh Rao',    username:'prof_dinesh',  firstName:'dinesh'},
    {fullName:'Dr. Meena Verma',     username:'prof_meena',   firstName:'meena'},
    {fullName:'Prof. Suman Jain',    username:'prof_suman',   firstName:'suman'},
    {fullName:'Dr. Ravi Pandey',     username:'prof_ravi',    firstName:'ravi'},
    {fullName:'Prof. Nita Sharma',   username:'prof_nita',    firstName:'nita'},
    {fullName:'Dr. Sita Krishnan',   username:'prof_sita',    firstName:'sita'},
    {fullName:'Prof. Hari Bansal',   username:'prof_hari',    firstName:'hari'},
    {fullName:'Dr. Geeta Arora',     username:'prof_geeta',   firstName:'geeta'},
    {fullName:'Prof. Ritu Singh',    username:'prof_ritu',    firstName:'ritu'},
    {fullName:'Dr. Pooja Saxena',    username:'prof_pooja',   firstName:'pooja'},
  ];
  const profInsertDocs: any[] = [];
  for (const p of profFaculty) {
    const pwd = await bcrypt.hash(`${p.firstName}123`, 10);
    profInsertDocs.push({
      name: p.fullName, username: p.username,
      email: `${p.username}@edu.in`, password: pwd, role: 'professor',
    });
  }
  await User.insertMany(profInsertDocs, { ordered: true });
  console.log(`✓ Created ${profInsertDocs.length} professor users`);

  // build dept → courses map
  const deptCourses: Record<string, typeof createdCourses> = {};
  for (const c of createdCourses) {
    if (!deptCourses[c.department]) deptCourses[c.department] = [];
    deptCourses[c.department].push(c);
  }

  // ── working dates (20 Mon-Fri) ────────────────────────────────────────────
  const dates: string[] = [];
  const d = new Date('2026-02-02');
  while (dates.length < 20) {
    if (d.getDay() !== 0 && d.getDay() !== 6)
      dates.push(d.toISOString().split('T')[0]);
    d.setDate(d.getDate() + 1);
  }

  // ── enrollments, attendance, grades ───────────────────────────────────────
  const enrollDocs:  any[] = [];
  const attendDocs:  any[] = [];
  const gradeDocs:   any[] = [];

  for (let i = 0; i < createdStudents.length; i++) {
    const st      = createdStudents[i];
    const sd      = STUDENTS[i];
    const sems    = semByYear[sd.year];
    const courses = deptCourses[sd.dept] ?? [];
    const special = SPECIAL[sd.id];

    // Determine grade and attendance patterns
    const attPat = special ? special.attendance : ATT[i % ATT.length];
    const gCur   = special ? special.gradesCur  : POOLS_CUR[i % POOLS_CUR.length];
    const gPrv   = special ? special.gradesPrv  : POOLS_PRV[i % POOLS_PRV.length];

    for (let ci = 0; ci < courses.length; ci++) {
      const course = courses[ci];

      // enrollment
      enrollDocs.push({ student: st._id, course: course._id, semester: sems.cur });

      // attendance — 20 days
      for (let di = 0; di < dates.length; di++) {
        attendDocs.push({
          student: st._id,
          course:  course._id,
          date:    dates[di],
          status:  attPat[di % attPat.length],
        });
      }

      // grades current semester
      const grCur = gCur[ci % gCur.length];
      gradeDocs.push({
        student:     st._id,
        course:      course._id,
        grade:       grCur,
        gradePoints: GP[grCur] ?? 0,
        semester:    sems.cur,
      });

      // grades previous semester
      const grPrv = gPrv[ci % gPrv.length];
      gradeDocs.push({
        student:     st._id,
        course:      course._id,
        grade:       grPrv,
        gradePoints: GP[grPrv] ?? 0,
        semester:    sems.prev,
      });
    }
  }

  await Enrollment.insertMany(enrollDocs, { ordered: false });
  console.log(`✓ Created ${enrollDocs.length} enrollments`);

  await Attendance.insertMany(attendDocs, { ordered: false });
  console.log(`✓ Created ${attendDocs.length} attendance records`);

  await Grade.insertMany(gradeDocs, { ordered: false });
  console.log(`✓ Created ${gradeDocs.length} grade records (2 semesters × 5 courses per student)`);

  // ── notices ───────────────────────────────────────────────────────────────
  await Notice.insertMany([
    {title:'End-Semester Examination Schedule',     body:'End semester exams begin April 15. Hall tickets available from April 1. Students must carry valid ID.',                                  type:'Exam',     priority:'High',   createdBy:admin._id},
    {title:'Mid-Semester Results Declared',         body:'Mid-semester results have been uploaded to the portal. Discrepancies must be reported within 7 days.',                                   type:'Academic', priority:'High',   createdBy:admin._id},
    {title:'Annual Technical Fest – TechNova 2026', body:'Registrations for TechNova open. Events: hackathon, paper presentation, robotics. Last date: March 25.',                                type:'Event',    priority:'Medium', createdBy:admin._id},
    {title:'Cultural Fest – Rang De 2026',          body:'Rang De 2026 will be held April 5–6. Register for dance, music, drama, and art via the student portal.',                                type:'Event',    priority:'Medium', createdBy:admin._id},
    {title:'Scholarship Applications – Merit',      body:'Students with CGPA above 8.5 are eligible. Submit applications to admin office by March 18.',                                           type:'Academic', priority:'High',   createdBy:admin._id},
    {title:'Library Fine Waiver',                   body:'One-time fine waiver for overdue books returned before March 20. Students are advised to clear dues.',                                   type:'General',  priority:'Low',    createdBy:admin._id},
    {title:'Placement Drive – Infosys & TCS',       body:'Campus drives on March 28–29. Eligible: CGPA >= 7.0. Register on placement portal by March 22.',                                       type:'Academic', priority:'High',   createdBy:admin._id},
    {title:'Sports Day – Registrations Open',       body:'Inter-department Sports Day April 10. Cricket, football, badminton, athletics. Register with dept coordinator.',                        type:'Event',    priority:'Medium', createdBy:admin._id},
    {title:'Laboratory Maintenance March 14–15',    body:'All computer and electronics labs closed March 14–15 for maintenance. Practicals on these dates will be rescheduled.',                 type:'General',  priority:'Low',    createdBy:admin._id},
    {title:'Anti-Ragging Committee Notice',         body:'Ragging is a punishable offence. Anti-ragging helpline available 24x7. Report incidents immediately.',                                  type:'General',  priority:'Medium', createdBy:admin._id},
  ]);
  console.log('✓ Created 10 notices');

  // ── settings ──────────────────────────────────────────────────────────────
  await Settings.insertMany([
    {key:'attendance_threshold', value:75,            label:'Minimum Attendance Percentage',       updatedBy:admin._id},
    {key:'current_semester',     value:'Semester VI', label:'Default Admin Dashboard Semester',    updatedBy:admin._id},
    {key:'academic_year',        value:'2025-26',     label:'Current Academic Year',               updatedBy:admin._id},
  ]);
  console.log('✓ Created settings');

  // ── summary ───────────────────────────────────────────────────────────────
  console.log('\n✅ Seed complete!\n');
  console.log('ADMIN      → username: admin         password: admin123');
  console.log('STUDENTS   → username: firstname     password: firstname123');
  console.log('PROFESSORS → username: prof_firstname password: firstname123');
  console.log('\n── 4 students with varied data ─────────────────────');
  console.log('CS01 Aarav Shah    → Star performer  (CGPA 9.8 | A+ all | 100% att)');
  console.log('CS06 Kabir Nair    → Consistent good (CGPA 8.6 | A/B+  | 90% att)');
  console.log('CS07 Dev Malhotra  → Average         (CGPA 6.9 | B/C+  | 72% att)');
  console.log('CS08 Reyansh Joshi → Struggling      (CGPA 5.4 | C/D/F | 50% att)\n');


  // ── timetable entries ─────────────────────────────────────────────────────
  // One entry per course per year-group. We create Mon/Wed/Fri lecture +
  // Tuesday lab for each course so the weekly grid looks rich.
  const ROOMS = ['A101','A102','A103','B201','B202','B203','C301','C302','Lab-1','Lab-2','Lab-3'];
  const SLOT_PAIRS: { start: string; end: string; type: 'Lecture'|'Lab'|'Tutorial' }[] = [
    { start:'08:00', end:'09:00', type:'Lecture'  },
    { start:'09:00', end:'10:00', type:'Lecture'  },
    { start:'10:00', end:'11:00', type:'Lecture'  },
    { start:'11:00', end:'12:00', type:'Tutorial' },
    { start:'12:00', end:'13:00', type:'Lecture'  },
    { start:'14:00', end:'16:00', type:'Lab'      },
    { start:'16:00', end:'17:00', type:'Lecture'  },
  ];
  const DAYS_CYCLE: ('Monday'|'Tuesday'|'Wednesday'|'Thursday'|'Friday')[] =
    ['Monday','Tuesday','Wednesday','Thursday','Friday'];

  const timetableDocs: any[] = [];
  createdCourses.forEach((course, idx) => {
    const semForCourse = (() => {
      // Use the semester of the majority of students enrolled in this dept
      const deptName = course.department as string;
      const deptStudents = STUDENTS.filter(s => s.dept === deptName);
      if (deptStudents.length === 0) return 'Semester VI';
      const yr = deptStudents[Math.floor(deptStudents.length / 2)].year;
      return semByYear[yr]?.cur ?? 'Semester VI';
    })();

    const slot  = SLOT_PAIRS[idx % SLOT_PAIRS.length];
    const day1  = DAYS_CYCLE[idx % DAYS_CYCLE.length];
    const day2  = DAYS_CYCLE[(idx + 2) % DAYS_CYCLE.length];
    const room  = ROOMS[idx % ROOMS.length];

    // Lecture slot 1
    timetableDocs.push({
      course:    course._id,
      day:       day1,
      startTime: slot.start,
      endTime:   slot.end,
      room,
      semester:  semForCourse,
      type:      slot.type,
    });
    // Second slot (different day)
    if (day1 !== day2) {
      const slot2 = SLOT_PAIRS[(idx + 3) % SLOT_PAIRS.length];
      timetableDocs.push({
        course:    course._id,
        day:       day2,
        startTime: slot2.start,
        endTime:   slot2.end,
        room:      ROOMS[(idx + 1) % ROOMS.length],
        semester:  semForCourse,
        type:      slot2.type,
      });
    }
  });

  await Timetable.insertMany(timetableDocs, { ordered: false });
  console.log(`✓ Created ${timetableDocs.length} timetable entries`);

  // ── fee records ───────────────────────────────────────────────────────────
  // Each student gets 4 fee types per current semester.
  // Varied status so the dashboard charts look interesting.
  const FEE_AMOUNTS: Record<string, number> = {
    Tuition: 45000, Library: 2000, Lab: 5000, Exam: 3000,
  };
  const FEE_TYPES = ['Tuition','Library','Lab','Exam'] as const;

  // Status distribution pattern (index % 10):
  // 0-3 → Paid, 4-5 → Pending, 6-7 → Overdue, 8 → Partial, 9 → Paid
  const statusPattern = (i: number): 'Paid'|'Pending'|'Overdue'|'Partial' => {
    const r = i % 10;
    if (r <= 3 || r === 9) return 'Paid';
    if (r <= 5)  return 'Pending';
    if (r <= 7)  return 'Overdue';
    return 'Partial';
  };

  const feeDocs: any[] = [];
  let feeIdx = 0;
  for (const st of createdStudents) {
    const sd   = STUDENTS.find(s => s.id === (st as any).studentId)!;
    const sems = semByYear[sd.year];
    const dueDate = new Date('2026-03-31');

    for (const feeType of FEE_TYPES) {
      const status    = statusPattern(feeIdx);
      const amount    = FEE_AMOUNTS[feeType];
      const paidAmount = status === 'Paid'    ? amount
                       : status === 'Partial' ? Math.round(amount * 0.5)
                       : 0;
      const paidDate   = (status === 'Paid' || status === 'Partial')
        ? new Date('2026-03-15') : undefined;

      feeDocs.push({
        student:       st._id,
        semester:      sems.cur,
        feeType,
        amount,
        paidAmount,
        dueDate,
        paidDate,
        status,
        transactionId: status === 'Paid' ? `TXN${String(feeIdx).padStart(5,'0')}` : undefined,
      });
      feeIdx++;
    }
  }

  await Fee.insertMany(feeDocs, { ordered: false });
  console.log(`✓ Created ${feeDocs.length} fee records`);

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => {
  console.error('\n❌ Seed failed:', err.message ?? err);
  if (err.code === 11000) {
    console.error('Duplicate key — try running seed again, it will clear first.');
  }
  process.exit(1);
});
