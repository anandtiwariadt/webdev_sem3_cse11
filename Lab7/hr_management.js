import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const DATA_FILE = path.join(__dirname, "employeeData.json");

app.use(cors({ origin: ["http://localhost:5173", "http://127.0.0.1:5173"] }));
app.use(express.json({ limit: "100kb" }));

if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, "[]");
}

function readEmployees() {
  const contents = fs.readFileSync(DATA_FILE, "utf8");
  const employees = contents.trim() ? JSON.parse(contents) : [];

  if (!Array.isArray(employees)) {
    throw new Error("employeeData.json must contain a JSON array");
  }
  return employees;
}

function writeEmployees(employees) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(employees, null, 2));
}

function validateEmployee(body) {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Request body must be a JSON object" };
  }

  const employeeId = typeof body.employeeId === "string" ? body.employeeId.trim() : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const designation = typeof body.designation === "string" ? body.designation.trim() : "";
  const mobileNumber = typeof body.mobileNumber === "string" ? body.mobileNumber.trim() : "";
  const salary = Number(body.salary);
  const mobileDigits = mobileNumber.replace(/\D/g, "").length;

  if (!employeeId || !name || !designation || !mobileNumber) {
    return { error: "Employee ID, name, designation, and mobile number are required" };
  }
  if (employeeId.length > 30 || name.length > 100 || designation.length > 100) {
    return { error: "Employee ID, name, or designation is too long" };
  }
  if (mobileDigits < 7 || mobileDigits > 15) {
    return { error: "Mobile number must contain 7 to 15 digits" };
  }
  if (!Number.isFinite(salary) || salary <= 0) {
    return { error: "Salary must be a positive number" };
  }

  return { employee: { employeeId, name, designation, mobileNumber, salary } };
}

function findEmployee(employees, employeeId) {
  const normalizedId = employeeId.toLowerCase();
  return employees.find((employee) => employee.employeeId.toLowerCase() === normalizedId);
}

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "HR Management API" });
});

app.get("/api/employees", (req, res) => {
  res.json({ data: readEmployees() });
});

app.post("/api/employees", (req, res) => {
  const validation = validateEmployee(req.body);
  if (validation.error) {
    return res.status(400).json({ error: validation.error });
  }

  const employees = readEmployees();
  if (findEmployee(employees, validation.employee.employeeId)) {
    return res.status(409).json({ error: "Employee ID already exists" });
  }

  employees.push(validation.employee);
  writeEmployees(employees);
  res.status(201).json({
    message: "Employee added successfully",
    data: validation.employee,
  });
});

app.put("/api/employees/:employeeId", (req, res) => {
  const employees = readEmployees();
  const currentEmployee = findEmployee(employees, req.params.employeeId);
  if (!currentEmployee) {
    return res.status(404).json({ error: "Employee not found" });
  }

  const validation = validateEmployee(req.body);
  if (validation.error) {
    return res.status(400).json({ error: validation.error });
  }
  if (validation.employee.employeeId.toLowerCase() !== currentEmployee.employeeId.toLowerCase()) {
    return res.status(400).json({ error: "Employee ID cannot be changed" });
  }

  Object.assign(currentEmployee, validation.employee);
  writeEmployees(employees);
  res.json({ message: "Employee updated successfully", data: currentEmployee });
});

app.delete("/api/employees/:employeeId", (req, res) => {
  const employees = readEmployees();
  const remainingEmployees = employees.filter(
    (employee) => employee.employeeId.toLowerCase() !== req.params.employeeId.toLowerCase()
  );
  if (remainingEmployees.length === employees.length) {
    return res.status(404).json({ error: "Employee not found" });
  }

  writeEmployees(remainingEmployees);
  res.json({ message: "Employee deleted successfully" });
});

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const badRequest = error.status === 400 || error.type === "entity.parse.failed";
  if (!badRequest) {
    console.error(error);
  }
  res.status(badRequest ? 400 : 500).json({
    error: badRequest ? "Invalid JSON request body" : "Internal server error",
  });
});

app.listen(PORT, () => {
  console.log(`HR Management API running at http://localhost:${PORT}`);
});
