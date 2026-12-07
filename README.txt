Laviab project (frontend split in two, ONE shared backend)

backend/      -> Spring Boot, unchanged (http://localhost:8080)
website/      -> public website       (http://localhost:5173)
admin-panel/  -> admin + super admin  (http://localhost:5174, login at /login)

Run:
  1) backend :  cd backend  && mvnw spring-boot:run
  2) website :  cd website  && copy .env.example .env && npm install && npm run dev
  3) admin   :  cd admin-panel && copy .env.example .env && npm install && npm run dev

Business registration (website /register -> admin-panel "Business approvals")
  1) Details  2) Documents (trade license, ID proof, optional business reg.)  3) 6-digit code  -> status Pending
  Admin opens admin-panel > Business approvals, views the documents, then Approves or Rejects.
  A user account is created only when the admin approves. Login works only after approval.
  Backend: new Flyway migration V8 runs automatically. Uploaded files are stored in backend/uploads/.
  app.verification.demo-mode=true (application.properties) shows the code on screen and in the server log.
  Set it to false for production and replace LoggingNotificationService with a real SMS/e-mail sender.
