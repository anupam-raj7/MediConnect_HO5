import { 
  type User, 
  type InsertUser, 
  type Patient, 
  type InsertPatient,
  type Doctor,
  type InsertDoctor,
  type Appointment,
  type InsertAppointment,
  type MedicalRecord,
  type InsertMedicalRecord,
  type Billing,
  type InsertBilling,
  type Communication,
  type InsertCommunication,
  type UserWithDetails,
  type AppointmentWithDetails,
  type BillingWithDetails
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getUserWithDetails(id: string): Promise<UserWithDetails | undefined>;

  // Patients
  getPatient(id: string): Promise<Patient | undefined>;
  getPatientByUserId(userId: string): Promise<Patient | undefined>;
  getAllPatients(): Promise<Patient[]>;
  createPatient(patient: InsertPatient): Promise<Patient>;
  updatePatient(id: string, patient: Partial<Patient>): Promise<Patient | undefined>;

  // Doctors
  getDoctor(id: string): Promise<Doctor | undefined>;
  getDoctorByUserId(userId: string): Promise<Doctor | undefined>;
  getAllDoctors(): Promise<Doctor[]>;
  createDoctor(doctor: InsertDoctor): Promise<Doctor>;

  // Appointments
  getAppointment(id: string): Promise<Appointment | undefined>;
  getAllAppointments(): Promise<AppointmentWithDetails[]>;
  getAppointmentsByPatientId(patientId: string): Promise<AppointmentWithDetails[]>;
  getAppointmentsByDoctorId(doctorId: string): Promise<AppointmentWithDetails[]>;
  createAppointment(appointment: InsertAppointment): Promise<Appointment>;
  updateAppointment(id: string, appointment: Partial<Appointment>): Promise<Appointment | undefined>;
  deleteAppointment(id: string): Promise<boolean>;

  // Medical Records
  getMedicalRecord(id: string): Promise<MedicalRecord | undefined>;
  getAllMedicalRecords(): Promise<MedicalRecord[]>;
  getMedicalRecordsByPatientId(patientId: string): Promise<MedicalRecord[]>;
  createMedicalRecord(record: InsertMedicalRecord): Promise<MedicalRecord>;
  updateMedicalRecord(id: string, record: Partial<MedicalRecord>): Promise<MedicalRecord | undefined>;

  // Billing
  getBilling(id: string): Promise<Billing | undefined>;
  getAllBilling(): Promise<BillingWithDetails[]>;
  getBillingByPatientId(patientId: string): Promise<BillingWithDetails[]>;
  createBilling(billing: InsertBilling): Promise<Billing>;
  updateBilling(id: string, billing: Partial<Billing>): Promise<Billing | undefined>;

  // Communications
  getCommunication(id: string): Promise<Communication | undefined>;
  getAllCommunications(): Promise<Communication[]>;
  getCommunicationsByUserId(userId: string): Promise<Communication[]>;
  createCommunication(communication: InsertCommunication): Promise<Communication>;
  markCommunicationAsRead(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private patients: Map<string, Patient> = new Map();
  private doctors: Map<string, Doctor> = new Map();
  private appointments: Map<string, Appointment> = new Map();
  private medicalRecords: Map<string, MedicalRecord> = new Map();
  private billing: Map<string, Billing> = new Map();
  private communications: Map<string, Communication> = new Map();

  constructor() {
    this.initializeDemoData();
  }

  private initializeDemoData() {
    // Demo users
    const demoUsers = [
      {
        id: "user-1",
        email: "doctor@demo.com",
        password: "demo123",
        role: "doctor",
        firstName: "Dr. Sarah",
        lastName: "Johnson",
        phone: "(555) 123-4567",
        createdAt: new Date(),
      },
      {
        id: "user-2", 
        email: "patient@demo.com",
        password: "demo123",
        role: "patient",
        firstName: "John",
        lastName: "Smith",
        phone: "(555) 234-5678",
        createdAt: new Date(),
      },
      {
        id: "user-3",
        email: "desk@demo.com", 
        password: "demo123",
        role: "frontdesk",
        firstName: "Emily",
        lastName: "Davis",
        phone: "(555) 345-6789",
        createdAt: new Date(),
      }
    ];

    demoUsers.forEach(user => this.users.set(user.id, user));

    // Demo doctor
    const demoDoctor = {
      id: "doctor-1",
      userId: "user-1",
      speciality: "Cardiology",
      licenseNumber: "MD12345",
      department: "Cardiology",
      createdAt: new Date(),
    };
    this.doctors.set(demoDoctor.id, demoDoctor);

    // Demo patient
    const demoPatient = {
      id: "patient-1",
      userId: "user-2",
      dateOfBirth: "1985-06-15",
      gender: "male",
      address: "123 Main St, City, State 12345",
      emergencyContact: "Jane Smith (555) 987-6543",
      insuranceProvider: "Blue Cross Blue Shield",
      insurancePolicyNumber: "BC12345678",
      status: "active",
      createdAt: new Date(),
    };
    this.patients.set(demoPatient.id, demoPatient);

    // Demo appointments
    const demoAppointments = [
      {
        id: "apt-1",
        patientId: "patient-1",
        doctorId: "doctor-1", 
        appointmentDate: "2024-01-15",
        appointmentTime: "09:00",
        type: "Consultation",
        status: "scheduled",
        notes: "Annual checkup",
        createdAt: new Date(),
      },
      {
        id: "apt-2",
        patientId: "patient-1",
        doctorId: "doctor-1",
        appointmentDate: "2024-01-15", 
        appointmentTime: "14:30",
        type: "Follow-up",
        status: "checked-in",
        notes: "Blood pressure follow-up",
        createdAt: new Date(),
      }
    ];
    demoAppointments.forEach(apt => this.appointments.set(apt.id, apt));

    // Demo medical records
    const demoRecords = [
      {
        id: "record-1",
        patientId: "patient-1",
        doctorId: "doctor-1",
        appointmentId: "apt-1",
        diagnosis: "Hypertension",
        treatment: "Prescribed ACE inhibitors",
        medications: "Lisinopril 10mg daily",
        notes: "Patient responding well to treatment",
        visitDate: "2024-01-10",
        createdAt: new Date(),
      }
    ];
    demoRecords.forEach(record => this.medicalRecords.set(record.id, record));

    // Demo billing
    const demoBilling = [
      {
        id: "bill-1",
        patientId: "patient-1",
        appointmentId: "apt-1",
        amount: "150.00",
        description: "Annual Consultation",
        status: "paid",
        dueDate: "2024-01-20",
        paidDate: "2024-01-15",
        paymentMethod: "credit_card",
        createdAt: new Date(),
      },
      {
        id: "bill-2",
        patientId: "patient-1", 
        appointmentId: "apt-2",
        amount: "75.00",
        description: "Follow-up Visit",
        status: "pending",
        dueDate: "2024-01-25",
        paidDate: null,
        paymentMethod: null,
        createdAt: new Date(),
      }
    ];
    demoBilling.forEach(bill => this.billing.set(bill.id, bill));
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      phone: insertUser.phone ?? null,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async getUserWithDetails(id: string): Promise<UserWithDetails | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;

    const userWithDetails: UserWithDetails = { ...user };

    if (user.role === "patient") {
      userWithDetails.patientDetails = Array.from(this.patients.values()).find(p => p.userId === id);
    } else if (user.role === "doctor") {
      userWithDetails.doctorDetails = Array.from(this.doctors.values()).find(d => d.userId === id);
    }

    return userWithDetails;
  }

  // Patients
  async getPatient(id: string): Promise<Patient | undefined> {
    return this.patients.get(id);
  }

  async getPatientByUserId(userId: string): Promise<Patient | undefined> {
    return Array.from(this.patients.values()).find(p => p.userId === userId);
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getAllPatients(): Promise<Patient[]> {
    return Array.from(this.patients.values());
  }

  async createPatient(insertPatient: InsertPatient): Promise<Patient> {
    const id = randomUUID();
    const patient: Patient = {
      ...insertPatient,
      id,
      userId: insertPatient.userId ?? null,
      dateOfBirth: insertPatient.dateOfBirth ?? null,
      gender: insertPatient.gender ?? null,
      address: insertPatient.address ?? null,
      emergencyContact: insertPatient.emergencyContact ?? null,
      insuranceProvider: insertPatient.insuranceProvider ?? null,
      insurancePolicyNumber: insertPatient.insurancePolicyNumber ?? null,
      status: insertPatient.status ?? null,
      createdAt: new Date(),
    };
    this.patients.set(id, patient);
    return patient;
  }

  async updatePatient(id: string, patientUpdate: Partial<Patient>): Promise<Patient | undefined> {
    const patient = this.patients.get(id);
    if (!patient) return undefined;

    const updatedPatient = { ...patient, ...patientUpdate };
    this.patients.set(id, updatedPatient);
    return updatedPatient;
  }

  // Doctors
  async getDoctor(id: string): Promise<Doctor | undefined> {
    return this.doctors.get(id);
  }

  async getDoctorByUserId(userId: string): Promise<Doctor | undefined> {
    return Array.from(this.doctors.values()).find(d => d.userId === userId);
  }

  async getAllDoctors(): Promise<Doctor[]> {
    return Array.from(this.doctors.values());
  }

  async createDoctor(insertDoctor: InsertDoctor): Promise<Doctor> {
    const id = randomUUID();
    const doctor: Doctor = {
      ...insertDoctor,
      id,
      userId: insertDoctor.userId ?? null,
      speciality: insertDoctor.speciality ?? null,
      licenseNumber: insertDoctor.licenseNumber ?? null,
      department: insertDoctor.department ?? null,
      createdAt: new Date(),
    };
    this.doctors.set(id, doctor);
    return doctor;
  }

  // Appointments
  async getAppointment(id: string): Promise<Appointment | undefined> {
    return this.appointments.get(id);
  }

  async getAllAppointments(): Promise<AppointmentWithDetails[]> {
    const appointments = Array.from(this.appointments.values());
    return appointments.map(apt => this.enrichAppointment(apt));
  }

  async getAppointmentsByPatientId(patientId: string): Promise<AppointmentWithDetails[]> {
    const appointments = Array.from(this.appointments.values()).filter(apt => apt.patientId === patientId);
    return appointments.map(apt => this.enrichAppointment(apt));
  }

  async getAppointmentsByDoctorId(doctorId: string): Promise<AppointmentWithDetails[]> {
    const appointments = Array.from(this.appointments.values()).filter(apt => apt.doctorId === doctorId);
    return appointments.map(apt => this.enrichAppointment(apt));
  }

  async createAppointment(insertAppointment: InsertAppointment): Promise<Appointment> {
    const id = randomUUID();
    const appointment: Appointment = {
      ...insertAppointment,
      id,
      patientId: insertAppointment.patientId ?? null,
      doctorId: insertAppointment.doctorId ?? null,
      status: insertAppointment.status ?? null,
      notes: insertAppointment.notes ?? null,
      createdAt: new Date(),
    };
    this.appointments.set(id, appointment);
    return appointment;
  }

  async updateAppointment(id: string, appointmentUpdate: Partial<Appointment>): Promise<Appointment | undefined> {
    const appointment = this.appointments.get(id);
    if (!appointment) return undefined;

    const updatedAppointment = { ...appointment, ...appointmentUpdate };
    this.appointments.set(id, updatedAppointment);
    return updatedAppointment;
  }

  async deleteAppointment(id: string): Promise<boolean> {
    return this.appointments.delete(id);
  }

  private enrichAppointment(appointment: Appointment): AppointmentWithDetails {
    const patient = this.patients.get(appointment.patientId || "");
    const doctor = this.doctors.get(appointment.doctorId || "");
    const patientUser = patient ? this.users.get(patient.userId || "") : undefined;
    const doctorUser = doctor ? this.users.get(doctor.userId || "") : undefined;

    return {
      ...appointment,
      patientName: patientUser ? `${patientUser.firstName} ${patientUser.lastName}` : undefined,
      doctorName: doctorUser ? `${doctorUser.firstName} ${doctorUser.lastName}` : undefined,
      patientEmail: patientUser?.email || undefined,
      doctorSpeciality: doctor?.speciality || undefined,
    };
  }

  // Medical Records
  async getMedicalRecord(id: string): Promise<MedicalRecord | undefined> {
    return this.medicalRecords.get(id);
  }

  async getAllMedicalRecords(): Promise<MedicalRecord[]> {
    return Array.from(this.medicalRecords.values());
  }

  async getMedicalRecordsByPatientId(patientId: string): Promise<MedicalRecord[]> {
    return Array.from(this.medicalRecords.values()).filter(record => record.patientId === patientId);
  }

  async createMedicalRecord(insertRecord: InsertMedicalRecord): Promise<MedicalRecord> {
    const id = randomUUID();
    const record: MedicalRecord = {
      ...insertRecord,
      id,
      patientId: insertRecord.patientId ?? null,
      doctorId: insertRecord.doctorId ?? null,
      appointmentId: insertRecord.appointmentId ?? null,
      diagnosis: insertRecord.diagnosis ?? null,
      treatment: insertRecord.treatment ?? null,
      medications: insertRecord.medications ?? null,
      notes: insertRecord.notes ?? null,
      createdAt: new Date(),
    };
    this.medicalRecords.set(id, record);
    return record;
  }

  async updateMedicalRecord(id: string, recordUpdate: Partial<MedicalRecord>): Promise<MedicalRecord | undefined> {
    const record = this.medicalRecords.get(id);
    if (!record) return undefined;

    const updatedRecord = { ...record, ...recordUpdate };
    this.medicalRecords.set(id, updatedRecord);
    return updatedRecord;
  }

  // Billing
  async getBilling(id: string): Promise<Billing | undefined> {
    return this.billing.get(id);
  }

  async getAllBilling(): Promise<BillingWithDetails[]> {
    const billings = Array.from(this.billing.values());
    return billings.map(bill => this.enrichBilling(bill));
  }

  async getBillingByPatientId(patientId: string): Promise<BillingWithDetails[]> {
    const billings = Array.from(this.billing.values()).filter(bill => bill.patientId === patientId);
    return billings.map(bill => this.enrichBilling(bill));
  }

  async createBilling(insertBilling: InsertBilling): Promise<Billing> {
    const id = randomUUID();
    const billing: Billing = {
      ...insertBilling,
      id,
      patientId: insertBilling.patientId ?? null,
      appointmentId: insertBilling.appointmentId ?? null,
      status: insertBilling.status ?? null,
      dueDate: insertBilling.dueDate ?? null,
      paidDate: insertBilling.paidDate ?? null,
      paymentMethod: insertBilling.paymentMethod ?? null,
      createdAt: new Date(),
    };
    this.billing.set(id, billing);
    return billing;
  }

  async updateBilling(id: string, billingUpdate: Partial<Billing>): Promise<Billing | undefined> {
    const billing = this.billing.get(id);
    if (!billing) return undefined;

    const updatedBilling = { ...billing, ...billingUpdate };
    this.billing.set(id, updatedBilling);
    return updatedBilling;
  }

  private enrichBilling(billing: Billing): BillingWithDetails {
    const patient = this.patients.get(billing.patientId || "");
    const patientUser = patient ? this.users.get(patient.userId || "") : undefined;

    return {
      ...billing,
      patientName: patientUser ? `${patientUser.firstName} ${patientUser.lastName}` : undefined,
      patientEmail: patientUser?.email,
    };
  }

  // Communications
  async getCommunication(id: string): Promise<Communication | undefined> {
    return this.communications.get(id);
  }

  async getAllCommunications(): Promise<Communication[]> {
    return Array.from(this.communications.values());
  }

  async getCommunicationsByUserId(userId: string): Promise<Communication[]> {
    return Array.from(this.communications.values()).filter(
      comm => comm.fromUserId === userId || comm.toUserId === userId
    );
  }

  async createCommunication(insertCommunication: InsertCommunication): Promise<Communication> {
    const id = randomUUID();
    const communication: Communication = {
      ...insertCommunication,
      id,
      fromUserId: insertCommunication.fromUserId ?? null,
      toUserId: insertCommunication.toUserId ?? null,
      subject: insertCommunication.subject ?? null,
      isRead: insertCommunication.isRead ?? null,
      createdAt: new Date(),
    };
    this.communications.set(id, communication);
    return communication;
  }

  async markCommunicationAsRead(id: string): Promise<boolean> {
    const communication = this.communications.get(id);
    if (!communication) return false;

    communication.isRead = true;
    this.communications.set(id, communication);
    return true;
  }
}

export const storage = new MemStorage();
