# Lab7 HR Management API

The employee API is in `hr_management.js`. It stores records in
`employeeData.json` and loads its port from `.env` using dotenv.

## Start the API

In PowerShell, open `Backend/Lab7` and run:

```powershell
npm.cmd install
npm.cmd start
```

By default the API runs at `http://localhost:3001`. The `.env` file contains
`PORT=3001`; change it only if you also update the frontend proxy.

## Postman requests

For **GET**, send:

```text
GET http://localhost:3001/api/employees
```

The response contains the employee rows under `data`. It will be an empty array
until an employee is added.

For **POST**, use the same URL, choose **Body → raw → JSON**, and send:

```json
{
  "employeeId": "EMP001",
  "name": "Ananya Sharma",
  "designation": "HR Executive",
  "mobileNumber": "+91 9876543210",
  "salary": 55000
}
```

Then send GET again to see the new row. Use `PUT
http://localhost:3001/api/employees/EMP001` with the full JSON record to update
it, and `DELETE http://localhost:3001/api/employees/EMP001` to remove it.

## React frontend

Start the frontend in `Frontend/Postman Page` with `npm.cmd run dev`. Its
`/hr-api` proxy forwards requests to this API.
