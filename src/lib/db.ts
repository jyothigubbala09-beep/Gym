// src/lib/db.ts

export interface Branch {
  id: string;
  name: string;
  location: string;
  managerId: string;
  phone: string;
  timings: string;
  status: 'active' | 'inactive';
  plans?: {
    '1month': number;
    '3months': number;
    '1year': number;
    'personalTrainer'?: number;
  };
}

export interface Manager {
  id: string;
  name: string;
  username: string;
  branchId: string;
  phone: string;
  email: string;
}

export interface Trainer {
  id: string;
  name: string;
  specialty: string;
  branchId: string;
  phone: string;
  experience: string;
}

export interface PaymentRecord {
  id: string;
  amount: number;
  date: string;
  status: 'success' | 'failed' | 'pending';
  planName: string;
  method: string;
  invoiceId: string;
  trainerFee?: number;
}

export interface WeightRecord {
  date: string;
  weight: number;
}

export interface HeightRecord {
  date: string;
  height: number;
}

export interface WorkoutExercise {
  name: string;
  sets: number;
  reps: string;
}

export interface WorkoutDay {
  day: string; // e.g. "Monday"
  exercises: WorkoutExercise[];
}

export interface DietMeal {
  meal: string; // e.g. "Breakfast"
  items: string;
  calories: number;
}

export interface DocumentFile {
  fileName: string;
  fileType: 'pdf' | 'image' | 'text';
  fileData: string; // Base64 data URL or raw text instructions
  uploadDate: string;
  downloadsCount?: number;
}

export interface Customer {
  id: string; // Membership ID: GCG-XXXXXX
  name: string;
  mobile: string;
  age: number;
  gender: 'Male' | 'Female' | 'Couple';
  height: number; // in cm
  weight: number; // in kg
  address: string;
  emergencyContact: string;
  branchId: string;
  planId: '1month' | '3months' | '1year';
  planPrice: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'expiring' | 'expired' | 'paused';
  paymentHistory: PaymentRecord[];
  attendance: string[]; // ISO Dates (YYYY-MM-DD)
  workoutPlan: WorkoutDay[];
  dietPlan: DietMeal[];
  weightHistory: WeightRecord[];
  heightHistory: HeightRecord[];
  hasPersonalTrainer: boolean;
  trainerFee: number;
  dietPlanFile?: DocumentFile;
  workoutPlanFile?: DocumentFile;
  notifications?: Array<{
    id: string;
    message: string;
    date: string;
    read: boolean;
  }>;
}

export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  date: string;
  branchId: string; // "all" or specific branch
  readBy: string[]; // User IDs who read it
}

export interface DatabaseState {
  branches: Branch[];
  managers: Manager[];
  trainers: Trainer[];
  customers: Customer[];
  notifications: SystemNotification[];
  systemSettings: {
    gymName: string;
    address: string;
    timings: {
      morning: string;
      evening: string;
    };
    plans: {
      '1month': number;
      '3months': number;
      '1year': number;
    };
  };
}

const DEFAULT_PLANS = {
  '1month': 1500,
  '3months': 3600,
  '1year': 8999,
};

const DEFAULT_STATE: DatabaseState = {
  branches: [
    {
      id: 'kompally',
      name: 'Golden Cell Gym - Kompally',
      location: 'Beside HDFC Bank Road, Kompally',
      managerId: 'mgr_kompally',
      phone: '+91 98765 43210',
      timings: '5:30 AM - 1:00 PM, 5:30 PM - 10:00 PM',
      status: 'active',
      plans: { '1month': 1500, '3months': 3600, '1year': 8999, 'personalTrainer': 1000 },
    },
    {
      id: 'suchitra',
      name: 'Golden Cell Gym - Suchitra',
      location: 'Opposite Suchitra Circle, Above HDFC Bank',
      managerId: 'mgr_suchitra',
      phone: '+91 98765 43211',
      timings: '5:30 AM - 1:00 PM, 5:30 PM - 10:00 PM',
      status: 'active',
      plans: { '1month': 1500, '3months': 3600, '1year': 8999, 'personalTrainer': 1000 },
    },
    {
      id: 'medchal',
      name: 'Golden Cell Gym - Medchal',
      location: 'Near Medchal Highway, Beside lane of Yjayanthi Theatre',
      managerId: 'mgr_medchal',
      phone: '+91 98765 43212',
      timings: '5:30 AM - 1:00 PM, 5:30 PM - 10:00 PM',
      status: 'active',
      plans: { '1month': 1500, '3months': 3600, '1year': 8999, 'personalTrainer': 1000 },
    },
  ],
  managers: [
    {
      id: 'mgr_kompally',
      name: 'Ramesh Reddy',
      username: 'kompally_mgr',
      branchId: 'kompally',
      phone: '+91 99999 88881',
      email: 'kompally@goldencell.com',
    },
    {
      id: 'mgr_suchitra',
      name: 'Suresh Kumar',
      username: 'suchitra_mgr',
      branchId: 'suchitra',
      phone: '+91 99999 88882',
      email: 'suchitra@goldencell.com',
    },
    {
      id: 'mgr_medchal',
      name: 'Koteshwar Rao',
      username: 'medchal_mgr',
      branchId: 'medchal',
      phone: '+91 99999 88883',
      email: 'medchal@goldencell.com',
    },
  ],
  trainers: [
    {
      id: 'tr_1',
      name: 'Vikram Dev',
      specialty: 'Strength & Conditioning',
      branchId: 'suchitra',
      phone: '+91 98888 77771',
      experience: '6 Years',
    },
    {
      id: 'tr_2',
      name: 'Rohan Sharma',
      specialty: 'Fat Loss & Cardio',
      branchId: 'kompally',
      phone: '+91 98888 77772',
      experience: '4 Years',
    },
    {
      id: 'tr_3',
      name: 'Priya Sen',
      specialty: 'Yoga & Flexibility',
      branchId: 'suchitra',
      phone: '+91 98888 77773',
      experience: '5 Years',
    },
    {
      id: 'tr_4',
      name: 'Sneha Reddy',
      specialty: 'Dietetics & Muscle Gain',
      branchId: 'medchal',
      phone: '+91 98888 77774',
      experience: '8 Years',
    },
    {
      id: 'tr_5',
      name: 'Karan Singh',
      specialty: 'Body Building Coach',
      branchId: 'kompally',
      phone: '+91 98888 77775',
      experience: '7 Years',
    },
  ],
  customers: [
    {
      id: 'GCG-100421',
      name: 'Rahul Sharma',
      mobile: '9876543210',
      age: 26,
      gender: 'Male',
      height: 178,
      weight: 82,
      address: 'Plot 45, Suchitra Colony, Hyderabad',
      emergencyContact: 'Vijay Sharma (Father) - 9876543219',
      branchId: 'suchitra',
      planId: '1year',
      planPrice: 8999,
      startDate: '2026-01-15',
      endDate: '2027-01-15',
      status: 'active',
      hasPersonalTrainer: true,
      trainerFee: 1000,
      dietPlanFile: {
        fileName: 'rahul_bulk_diet.pdf',
        fileType: 'pdf',
        fileData: 'data:application/pdf;base64,JVBERi0xLjQKJcOkw7zDtsOfCjIgMCBvYmoKPDwKL0xlbmd0aCAzNSAvRmlsdGVyIC9GbGF0ZURlY29kZSA+PgpzdHJlYW0Ke21vY2sgcGRmIHJhaHVsIGRpZXQgcGFja2FnZX0KM2dyYW0KZW5kc3RyZWFtCmVuZG9iagoxIDAgb2JqCjw8Ci9UeXBlIC9QYWdlCi9QYXJlbnQgMyAwIFIKL01lZGlhQm94IFswIDAgNTk1IDg0Ml0KL0NvbnRlbnRzIDIgMCBSCj4+CmVuZG9iagozIDAgb2JqCjw8Ci9UeXBlIC9QYWdlcwovS2lkcyBbMSAwIFJdCi9Db3VudCAxCj4+CmVuZG9iago0IDAgb2JqCjw8Ci9UeXBlIC9DYXRhbG9nCi9QYWdlcyAzIDAgUgo+PiklJUVPRg==',
        uploadDate: '2026-07-01'
      },
      paymentHistory: [
        {
          id: 'pay_001',
          amount: 20999, // 8999 + 12000 trainer fee
          date: '2026-01-15',
          status: 'success',
          planName: '1 Year Plan',
          method: 'UPI (GPay)',
          invoiceId: 'INV-2026-001',
          trainerFee: 12000,
        },
      ],
      attendance: ['2026-06-28', '2026-06-29', '2026-06-30', '2026-07-01', '2026-07-02', '2026-07-03', '2026-07-04'],
      workoutPlan: [
        {
          day: 'Monday (Chest & Triceps)',
          exercises: [
            { name: 'Incline Bench Press', sets: 4, reps: '10, 10, 8, 8' },
            { name: 'Dumbbell Flys', sets: 3, reps: '12' },
            { name: 'Tricep Pushdowns', sets: 4, reps: '15, 12, 10, 10' },
            { name: 'Overhead Extension', sets: 3, reps: '12' },
          ],
        },
        {
          day: 'Wednesday (Back & Biceps)',
          exercises: [
            { name: 'Lat Pulldowns', sets: 4, reps: '12, 10, 8, 8' },
            { name: 'Bent Over Rows', sets: 3, reps: '10' },
            { name: 'Barbell Curls', sets: 4, reps: '12, 10, 10, 8' },
            { name: 'Hammer Curls', sets: 3, reps: '12' },
          ],
        },
        {
          day: 'Friday (Legs & Shoulders)',
          exercises: [
            { name: 'Barbell Squats', sets: 4, reps: '12, 10, 8, 6' },
            { name: 'Leg Press', sets: 3, reps: '12' },
            { name: 'Overhead Press', sets: 4, reps: '10, 8, 8, 6' },
            { name: 'Lateral Raises', sets: 3, reps: '15' },
          ],
        },
      ],
      dietPlan: [
        { meal: 'Breakfast', items: 'Oats with milk, scoop of whey protein, 1 banana', calories: 550 },
        { meal: 'Lunch', items: '200g grilled chicken breast, 1 cup brown rice, mixed green salad', calories: 600 },
        { meal: 'Evening Snack', items: '4 boiled egg whites, 1 apple, almonds', calories: 250 },
        { meal: 'Dinner', items: '150g grilled fish or paneer, stir-fried broccoli, sweet potato', calories: 450 },
      ],
      weightHistory: [
        { date: '2026-01-15', weight: 88 },
        { date: '2026-03-15', weight: 85 },
        { date: '2026-05-15', weight: 83.2 },
        { date: '2026-07-04', weight: 82 },
      ],
      heightHistory: [{ date: '2026-01-15', height: 178 }],
    },
    {
      id: 'GCG-100422',
      name: 'Anjali Rao',
      mobile: '9848022338',
      age: 24,
      gender: 'Female',
      height: 165,
      weight: 65,
      address: 'Pragathi Nagar, Kompally, Hyderabad',
      emergencyContact: 'Mohan Rao (Father) - 9848022339',
      branchId: 'kompally',
      planId: '3months',
      planPrice: 3600,
      startDate: '2026-05-10',
      endDate: '2026-08-10',
      status: 'active',
      hasPersonalTrainer: false,
      trainerFee: 1000,
      paymentHistory: [
        {
          id: 'pay_002',
          amount: 3600,
          date: '2026-05-10',
          status: 'success',
          planName: '3 Months Plan',
          method: 'Credit Card',
          invoiceId: 'INV-2026-002',
          trainerFee: 0,
        },
      ],
      attendance: ['2026-06-29', '2026-07-01', '2026-07-02', '2026-07-04'],
      workoutPlan: [
        {
          day: 'Tuesday (Lower Body Focus)',
          exercises: [
            { name: 'Goblet Squats', sets: 4, reps: '15' },
            { name: 'Romanian Deadlifts', sets: 4, reps: '12' },
            { name: 'Glute Bridges', sets: 3, reps: '15' },
          ],
        },
        {
          day: 'Thursday (Upper Body Focus)',
          exercises: [
            { name: 'Dumbbell Shoulder Press', sets: 3, reps: '12' },
            { name: 'Dumbbell Rows', sets: 3, reps: '12' },
            { name: 'Incline Pushups', sets: 3, reps: '10' },
          ],
        },
      ],
      dietPlan: [
        { meal: 'Breakfast', items: '3 scrambled egg whites, 2 slices whole-wheat toast, green tea', calories: 350 },
        { meal: 'Lunch', items: '150g grilled paneer, bowl of dal, cooked quinoa', calories: 450 },
        { meal: 'Dinner', items: 'Mixed vegetable soup, grilled chicken salad or stir-fry tofu', calories: 350 },
      ],
      weightHistory: [
        { date: '2026-05-10', weight: 68 },
        { date: '2026-07-04', weight: 65 },
      ],
      heightHistory: [{ date: '2026-05-10', height: 165 }],
    },
    {
      id: 'GCG-100423',
      name: 'Ganesh Kumar',
      mobile: '9123456789',
      age: 31,
      gender: 'Male',
      height: 172,
      weight: 79,
      address: 'Medchal Town, Hyderabad',
      emergencyContact: 'Laxmi K. (Wife) - 9123456780',
      branchId: 'medchal',
      planId: '1month',
      planPrice: 1500,
      startDate: '2026-06-06',
      endDate: '2026-07-06', // expiring in 2 days from July 4
      status: 'expiring',
      hasPersonalTrainer: true,
      trainerFee: 1000,
      paymentHistory: [
        {
          id: 'pay_003',
          amount: 2500, // 1500 base + 1000 trainer fee
          date: '2026-06-06',
          status: 'success',
          planName: '1 Month Plan',
          method: 'Net Banking',
          invoiceId: 'INV-2026-003',
          trainerFee: 1000,
        },
      ],
      attendance: ['2026-06-25', '2026-06-26', '2026-06-28', '2026-06-30', '2026-07-02'],
      workoutPlan: [
        {
          day: 'Full Body HIIT',
          exercises: [
            { name: 'Kettlebell Swings', sets: 4, reps: '45 seconds' },
            { name: 'Burpees', sets: 4, reps: '30 seconds' },
            { name: 'Plank Holds', sets: 3, reps: '1 minute' },
          ],
        },
      ],
      dietPlan: [
        { meal: 'General diet', items: 'High protein vegetarian diet, focus on salads, sprouts, paneer, and lentils. Avoid sweets.', calories: 1800 },
      ],
      weightHistory: [{ date: '2026-06-06', weight: 79 }],
      heightHistory: [{ date: '2026-06-06', height: 172 }],
    },
    {
      id: 'GCG-100424',
      name: 'Sneha Reddy',
      mobile: '8888899999',
      age: 28,
      gender: 'Female',
      height: 160,
      weight: 54,
      address: 'Road No. 4, Green Hills, Suchitra',
      emergencyContact: 'Raja Reddy (Brother) - 8888899990',
      branchId: 'suchitra',
      planId: '3months',
      planPrice: 3600,
      startDate: '2026-05-01',
      endDate: '2026-08-01',
      status: 'paused',
      hasPersonalTrainer: false,
      trainerFee: 1000,
      paymentHistory: [
        {
          id: 'pay_004',
          amount: 3600,
          date: '2026-05-01',
          status: 'success',
          planName: '3 Months Plan',
          method: 'UPI (PhonePe)',
          invoiceId: 'INV-2026-004',
          trainerFee: 0,
        },
      ],
      attendance: ['2026-05-02', '2026-05-03', '2026-05-05', '2026-05-08'], // paused in mid-May due to health issues
      workoutPlan: [],
      dietPlan: [],
      weightHistory: [{ date: '2026-05-01', weight: 54 }],
      heightHistory: [{ date: '2026-05-01', height: 160 }],
    },
    {
      id: 'GCG-100425',
      name: 'Karan Singh',
      mobile: '7777766666',
      age: 22,
      gender: 'Male',
      height: 183,
      weight: 91,
      address: 'Kompally Vistas, Hyderabad',
      emergencyContact: 'Jaspal Singh (Father) - 7777766660',
      branchId: 'kompally',
      planId: '1month',
      planPrice: 1500,
      startDate: '2026-05-01',
      endDate: '2026-06-01', // expired
      status: 'expired',
      hasPersonalTrainer: false,
      trainerFee: 1000,
      paymentHistory: [
        {
          id: 'pay_005',
          amount: 1500,
          date: '2026-05-01',
          status: 'success',
          planName: '1 Month Plan',
          method: 'Cash',
          invoiceId: 'INV-2026-005',
          trainerFee: 0,
        },
      ],
      attendance: ['2026-05-02', '2026-05-04', '2026-05-08', '2026-05-12', '2026-05-15', '2026-05-20'],
      workoutPlan: [],
      dietPlan: [],
      weightHistory: [{ date: '2026-05-01', weight: 91 }],
      heightHistory: [{ date: '2026-05-01', height: 183 }],
    },
    {
      id: 'GCG-100426',
      name: 'Manish & Kirti',
      mobile: '9988776655',
      age: 29,
      gender: 'Couple',
      height: 170, // combined/average representation
      weight: 138, // total weight
      address: 'Gayathri Nagar, Medchal',
      emergencyContact: 'Vijay (Brother) - 9988776600',
      branchId: 'medchal',
      planId: '1year',
      planPrice: 8999,
      startDate: '2026-04-10',
      endDate: '2027-04-10',
      status: 'active',
      hasPersonalTrainer: false,
      trainerFee: 1000,
      paymentHistory: [
        {
          id: 'pay_006',
          amount: 8999,
          date: '2026-04-10',
          status: 'success',
          planName: '1 Year Couple Plan',
          method: 'UPI (GPay)',
          invoiceId: 'INV-2026-006',
          trainerFee: 0,
        },
      ],
      attendance: ['2026-06-25', '2026-06-28', '2026-06-30', '2026-07-02', '2026-07-03'],
      workoutPlan: [
        {
          day: 'Combined Cardio & Toning',
          exercises: [
            { name: 'Treadmill Jogging', sets: 1, reps: '20 minutes' },
            { name: 'Dumbbell Squats', sets: 3, reps: '15' },
            { name: 'Core Crunches', sets: 3, reps: '20' },
          ],
        },
      ],
      dietPlan: [
        { meal: 'General Diet', items: 'Focus on balanced macros, lean proteins, green veggies, plenty of hydration.', calories: 2000 },
      ],
      weightHistory: [{ date: '2026-04-10', weight: 138 }],
      heightHistory: [{ date: '2026-04-10', height: 170 }],
    },
  ],
  notifications: [
    {
      id: 'not_1',
      title: 'Power Outage Notice',
      message: 'Due to municipal maintenance, the Suchitra branch will have no power on July 6th from 1:00 PM to 4:00 PM. Morning/evening sessions remain unaffected.',
      date: '2026-07-04',
      branchId: 'suchitra',
      readBy: [],
    },
    {
      id: 'not_2',
      title: 'Diet & Nutrition Workshop',
      message: 'Learn to prep meals correctly! Join our free Diet Workshop with Sneha Reddy this Sunday at 10:00 AM. Location: Suchitra Main Floor.',
      date: '2026-07-03',
      branchId: 'all',
      readBy: [],
    },
    {
      id: 'not_3',
      title: 'Kompally Branch Air Conditioning Serviced',
      message: 'All AC units in the main weight training room have been fully serviced for your comfort.',
      date: '2026-07-02',
      branchId: 'kompally',
      readBy: [],
    },
  ],
  systemSettings: {
    gymName: 'Golden Cell Gym',
    address: 'Beside lane of Yjayanthi Theatre, Opposite HDFC Bank, 2nd Floor, Ramulamma Nilayam.',
    timings: {
      morning: '5:30 AM - 1:00 PM',
      evening: '5:30 PM - 10:00 PM',
    },
    plans: DEFAULT_PLANS,
  },
};

const DB_KEY = 'goldencell_gym_db';

export function getStoredData(): DatabaseState {
  if (typeof window === 'undefined') {
    return DEFAULT_STATE;
  }
  
  const saved = localStorage.getItem(DB_KEY);
  if (!saved) {
    localStorage.setItem(DB_KEY, JSON.stringify(DEFAULT_STATE));
    return DEFAULT_STATE;
  }
  
  try {
    return JSON.parse(saved);
  } catch (e) {
    console.error('Error parsing localstorage db, resetting:', e);
    localStorage.setItem(DB_KEY, JSON.stringify(DEFAULT_STATE));
    return DEFAULT_STATE;
  }
}

export function saveStoredData(state: DatabaseState): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(DB_KEY, JSON.stringify(state));
  }
}

// 1. Branches
export function createBranch(branch: Omit<Branch, 'id'>): Branch {
  const state = getStoredData();
  const newBranch: Branch = {
    ...branch,
    id: branch.name.toLowerCase().replace(/[^a-z0-9]/g, '_') + '_' + Date.now().toString().slice(-4),
  };
  state.branches.push(newBranch);
  saveStoredData(state);
  return newBranch;
}

export function updateBranch(branch: Branch): void {
  const state = getStoredData();
  state.branches = state.branches.map((b) => (b.id === branch.id ? branch : b));
  saveStoredData(state);
}

export function deleteBranch(id: string): void {
  const state = getStoredData();
  state.branches = state.branches.filter((b) => b.id !== id);
  state.managers = state.managers.map((m) => (m.branchId === id ? { ...m, branchId: '' } : m));
  state.trainers = state.trainers.filter((t) => t.branchId !== id);
  saveStoredData(state);
}

// 2. Managers
export function createManager(manager: Omit<Manager, 'id'>): Manager {
  const state = getStoredData();
  const newManager: Manager = {
    ...manager,
    id: 'mgr_' + Date.now().toString(),
  };
  state.managers.push(newManager);
  
  if (manager.branchId) {
    state.branches = state.branches.map((b) =>
      b.id === manager.branchId ? { ...b, managerId: newManager.id } : b
    );
  }
  
  saveStoredData(state);
  return newManager;
}

export function removeManager(id: string): void {
  const state = getStoredData();
  const managerToRemove = state.managers.find((m) => m.id === id);
  
  if (managerToRemove && managerToRemove.branchId) {
    state.branches = state.branches.map((b) =>
      b.id === managerToRemove.branchId ? { ...b, managerId: '' } : b
    );
  }
  
  state.managers = state.managers.filter((m) => m.id !== id);
  saveStoredData(state);
}

// 3. Customers
export function addCustomer(customer: Omit<Customer, 'id' | 'paymentHistory' | 'attendance' | 'workoutPlan' | 'dietPlan' | 'weightHistory' | 'heightHistory'>): Customer {
  const state = getStoredData();
  const membershipNum = Math.floor(100000 + Math.random() * 900000);
  const membershipId = `GCG-${membershipNum}`;
  
  // Resolve branch plans
  const branch = state.branches.find(b => b.id === customer.branchId);
  const branchPlans = branch?.plans || state.systemSettings.plans;
  const planPrice = branchPlans[customer.planId];
  const trainerFee = (branch?.plans && branch.plans.personalTrainer !== undefined) ? branch.plans.personalTrainer : 1000;

  const months = customer.planId === '1month' ? 1 : customer.planId === '3months' ? 3 : 12;
  const trainerFeeAmount = customer.hasPersonalTrainer ? (trainerFee * months) : 0;
  const totalPaid = planPrice + trainerFeeAmount;

  const payment: PaymentRecord = {
    id: 'pay_' + Date.now().toString(),
    amount: totalPaid,
    date: customer.startDate,
    status: 'success',
    planName: customer.planId === '1month' ? '1 Month Plan' : customer.planId === '3months' ? '3 Months Plan' : '1 Year Plan',
    method: 'UPI Sim',
    invoiceId: 'INV-' + Date.now().toString().slice(-6),
    trainerFee: trainerFeeAmount,
  };

  const newCustomer: Customer = {
    ...customer,
    id: membershipId,
    planPrice: planPrice,
    trainerFee: trainerFee,
    paymentHistory: [payment],
    attendance: [],
    workoutPlan: [
      {
        day: 'Monday (Chest & Arms)',
        exercises: [
          { name: 'Bench Press', sets: 3, reps: '12, 10, 8' },
          { name: 'Bicep Curl', sets: 3, reps: '12' },
          { name: 'Tricep Dip', sets: 3, reps: '15' },
        ],
      },
      {
        day: 'Wednesday (Back & Core)',
        exercises: [
          { name: 'Lat Pulldowns', sets: 3, reps: '12' },
          { name: 'Plank Hold', sets: 3, reps: '1 min' },
        ],
      },
    ],
    dietPlan: [
      { meal: 'Morning Breakfast', items: 'Oats, Egg Whites, Fruits', calories: 400 },
      { meal: 'Noon Lunch', items: 'Chicken/Paneer Breast, Veggies, Rice', calories: 500 },
    ],
    weightHistory: [{ date: customer.startDate, weight: customer.weight }],
    heightHistory: [{ date: customer.startDate, height: customer.height }],
  };

  state.customers.push(newCustomer);
  saveStoredData(state);
  return newCustomer;
}

export function updateCustomer(customer: Customer): void {
  const state = getStoredData();
  state.customers = state.customers.map((c) => (c.id === customer.id ? customer : c));
  saveStoredData(state);
}

export function deleteCustomer(id: string): void {
  const state = getStoredData();
  state.customers = state.customers.filter((c) => c.id !== id);
  saveStoredData(state);
}

// 4. Trainers
export function addTrainer(trainer: Omit<Trainer, 'id'>): Trainer {
  const state = getStoredData();
  const newTrainer: Trainer = {
    ...trainer,
    id: 'tr_' + Date.now().toString(),
  };
  state.trainers.push(newTrainer);
  saveStoredData(state);
  return newTrainer;
}

export function deleteTrainer(id: string): void {
  const state = getStoredData();
  state.trainers = state.trainers.filter((t) => t.id !== id);
  saveStoredData(state);
}

// 5. Attendance Check-in
export function checkInCustomer(membershipId: string, dateStr: string): { success: boolean; message: string } {
  const state = getStoredData();
  const customer = state.customers.find((c) => c.id === membershipId);
  
  if (!customer) {
    return { success: false, message: 'Member ID not found.' };
  }
  
  if (customer.status === 'expired') {
    return { success: false, message: 'Membership has expired. Please renew first.' };
  }
  if (customer.status === 'paused') {
    return { success: false, message: 'Membership is paused. Please resume first.' };
  }

  if (customer.attendance.includes(dateStr)) {
    return { success: true, message: `Check-in successful! Already checked in for today.` };
  }

  customer.attendance.push(dateStr);
  state.customers = state.customers.map((c) => (c.id === membershipId ? customer : c));
  saveStoredData(state);

  return { success: true, message: `Checked in successfully for ${customer.name}!` };
}

// 6. Renew Membership
export function renewCustomerMembership(membershipId: string, planId: '1month' | '3months' | '1year', startDate: string): Customer | null {
  const state = getStoredData();
  const idx = state.customers.findIndex((c) => c.id === membershipId);
  if (idx === -1) return null;

  const customer = state.customers[idx];
  
  // Resolve branch plans
  const branch = state.branches.find(b => b.id === customer.branchId);
  const branchPlans = branch?.plans || state.systemSettings.plans;
  const price = branchPlans[planId];
  const trainerFee = (branch?.plans && branch.plans.personalTrainer !== undefined) ? branch.plans.personalTrainer : 1000;
  
  const sDate = new Date(startDate);
  if (planId === '1month') {
    sDate.setMonth(sDate.getMonth() + 1);
  } else if (planId === '3months') {
    sDate.setMonth(sDate.getMonth() + 3);
  } else {
    sDate.setFullYear(sDate.getFullYear() + 1);
  }
  const endDate = sDate.toISOString().split('T')[0];

  const months = planId === '1month' ? 1 : planId === '3months' ? 3 : 12;
  const trainerFeeAmount = customer.hasPersonalTrainer ? (trainerFee * months) : 0;
  const totalAmount = price + trainerFeeAmount;

  const payment: PaymentRecord = {
    id: 'pay_' + Date.now().toString(),
    amount: totalAmount,
    date: startDate,
    status: 'success',
    planName: planId === '1month' ? '1 Month Plan' : planId === '3months' ? '3 Months Plan' : '1 Year Plan',
    method: 'UPI Sim',
    invoiceId: 'INV-' + Date.now().toString().slice(-6),
    trainerFee: trainerFeeAmount,
  };

  customer.planId = planId;
  customer.planPrice = price;
  customer.trainerFee = trainerFee;
  customer.startDate = startDate;
  customer.endDate = endDate;
  customer.status = 'active';
  customer.paymentHistory.unshift(payment);
  
  state.customers[idx] = customer;
  saveStoredData(state);
  return customer;
}

// 7. Pause/Resume Membership
export function togglePauseCustomer(membershipId: string): Customer | null {
  const state = getStoredData();
  const idx = state.customers.findIndex((c) => c.id === membershipId);
  if (idx === -1) return null;

  const customer = state.customers[idx];
  if (customer.status === 'paused') {
    customer.status = 'active';
  } else if (customer.status === 'active' || customer.status === 'expiring') {
    customer.status = 'paused';
  }
  
  state.customers[idx] = customer;
  saveStoredData(state);
  return customer;
}

// 8. Notifications
export function addNotification(notif: Omit<SystemNotification, 'id' | 'date' | 'readBy'>): SystemNotification {
  const state = getStoredData();
  const newNotif: SystemNotification = {
    ...notif,
    id: 'not_' + Date.now().toString(),
    date: new Date().toISOString().split('T')[0],
    readBy: [],
  };
  state.notifications.unshift(newNotif);
  saveStoredData(state);
  return newNotif;
}
