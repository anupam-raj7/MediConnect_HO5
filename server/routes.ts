import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertPatientSchema, insertDoctorSchema, insertAppointmentSchema, insertMedicalRecordSchema, insertBillingSchema, insertCommunicationSchema } from "@shared/schema";
import bcrypt from "bcrypt";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { email, password, role, firstName, lastName, phone, ...extraData } = req.body;
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists with this email" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      const userData = insertUserSchema.parse({
        email,
        password: hashedPassword,
        role,
        firstName,
        lastName,
        phone,
      });

      const user = await storage.createUser(userData);

      // Create role-specific record
      if (role === "patient") {
        const patientData = insertPatientSchema.parse({
          userId: user.id,
          dateOfBirth: extraData.dateOfBirth,
          gender: extraData.gender,
          address: extraData.address,
          emergencyContact: extraData.emergencyContact,
          insuranceProvider: extraData.insuranceProvider,
          insurancePolicyNumber: extraData.insurancePolicyNumber,
        });
        await storage.createPatient(patientData);
      } else if (role === "doctor") {
        const doctorData = insertDoctorSchema.parse({
          userId: user.id,
          speciality: extraData.speciality,
          licenseNumber: extraData.licenseNumber,
          department: extraData.department,
        });
        await storage.createDoctor(doctorData);
      }

      // Don't send password back
      const { password: _, ...userResponse } = user;
      res.json({ user: userResponse });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // For demo accounts, allow simple password check
      const isValidPassword = user.email.endsWith("@demo.com") 
        ? password === "demo123" 
        : await bcrypt.compare(password, user.password);

      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const userWithDetails = await storage.getUserWithDetails(user.id);
      const { password: _, ...userResponse } = userWithDetails || user;
      res.json({ user: userResponse });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // User routes
  app.get("/api/users", async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      const usersWithoutPasswords = users.map(user => {
        const { password: _, ...userResponse } = user;
        return userResponse;
      });
      res.json(usersWithoutPasswords);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUserWithDetails(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      const { password: _, ...userResponse } = user;
      res.json(userResponse);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Patient routes
  app.get("/api/patients", async (req, res) => {
    try {
      const patients = await storage.getAllPatients();
      res.json(patients);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/patients", async (req, res) => {
    try {
      const patientData = insertPatientSchema.parse(req.body);
      const patient = await storage.createPatient(patientData);
      res.json(patient);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/patients/:id", async (req, res) => {
    try {
      const patient = await storage.updatePatient(req.params.id, req.body);
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }
      res.json(patient);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Doctor routes
  app.get("/api/doctors", async (req, res) => {
    try {
      const doctors = await storage.getAllDoctors();
      res.json(doctors);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Appointment routes
  app.get("/api/appointments", async (req, res) => {
    try {
      const { patientId, doctorId } = req.query;
      let appointments;

      if (patientId) {
        appointments = await storage.getAppointmentsByPatientId(patientId as string);
      } else if (doctorId) {
        appointments = await storage.getAppointmentsByDoctorId(doctorId as string);
      } else {
        appointments = await storage.getAllAppointments();
      }

      res.json(appointments);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/appointments", async (req, res) => {
    try {
      const appointmentData = insertAppointmentSchema.parse(req.body);
      const appointment = await storage.createAppointment(appointmentData);
      res.json(appointment);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/appointments/:id", async (req, res) => {
    try {
      const appointment = await storage.updateAppointment(req.params.id, req.body);
      if (!appointment) {
        return res.status(404).json({ message: "Appointment not found" });
      }
      res.json(appointment);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/appointments/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteAppointment(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Appointment not found" });
      }
      res.json({ message: "Appointment deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Medical Records routes
  app.get("/api/medical-records", async (req, res) => {
    try {
      const { patientId } = req.query;
      const records = patientId 
        ? await storage.getMedicalRecordsByPatientId(patientId as string)
        : await storage.getAllMedicalRecords();
      res.json(records);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/medical-records", async (req, res) => {
    try {
      const recordData = insertMedicalRecordSchema.parse(req.body);
      const record = await storage.createMedicalRecord(recordData);
      res.json(record);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/medical-records/:id", async (req, res) => {
    try {
      const record = await storage.updateMedicalRecord(req.params.id, req.body);
      if (!record) {
        return res.status(404).json({ message: "Medical record not found" });
      }
      res.json(record);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Billing routes
  app.get("/api/billing", async (req, res) => {
    try {
      const { patientId } = req.query;
      const billing = patientId 
        ? await storage.getBillingByPatientId(patientId as string)
        : await storage.getAllBilling();
      res.json(billing);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/billing", async (req, res) => {
    try {
      const billingData = insertBillingSchema.parse(req.body);
      const billing = await storage.createBilling(billingData);
      res.json(billing);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/billing/:id", async (req, res) => {
    try {
      const billing = await storage.updateBilling(req.params.id, req.body);
      if (!billing) {
        return res.status(404).json({ message: "Billing record not found" });
      }
      res.json(billing);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Communication routes
  app.get("/api/communications", async (req, res) => {
    try {
      const { userId } = req.query;
      const communications = userId 
        ? await storage.getCommunicationsByUserId(userId as string)
        : await storage.getAllCommunications();
      res.json(communications);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/communications/:userId", async (req, res) => {
    try {
      const communications = await storage.getCommunicationsByUserId(req.params.userId);
      res.json(communications);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/communications", async (req, res) => {
    try {
      const communicationData = insertCommunicationSchema.parse(req.body);
      const communication = await storage.createCommunication(communicationData);
      res.json(communication);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/communications/:id/read", async (req, res) => {
    try {
      const success = await storage.markCommunicationAsRead(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Communication not found" });
      }
      res.json({ message: "Communication marked as read" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
