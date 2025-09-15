import {setGlobalOptions} from "firebase-functions";
import {onRequest} from "firebase-functions/https";
import * as logger from "firebase-functions/logger";
import * as nodemailer from "nodemailer";
import {defineSecret} from "firebase-functions/params";

// Define secrets for Zoho SMTP configuration
const zohoEmail = defineSecret("ZOHO_EMAIL");
const zohoPassword = defineSecret("ZOHO_PASSWORD");

// For cost control, you can set the maximum number of containers that can be
// running at the same time.
setGlobalOptions({ maxInstances: 10 });

// Contact form email function
export const sendEmail = onRequest(
  {
    cors: ["https://dhrudhi.in", "https://dhrudhi-labs-website.web.app", "http://localhost:3000"],
    secrets: [zohoEmail, zohoPassword],
  },
  async (request, response) => {
    // Only allow POST requests
    if (request.method !== "POST") {
      response.status(405).json({ error: "Method not allowed" });
      return;
    }

    try {
      const { name, email, phone, message } = request.body;

      // Validate required fields
      if (!name || !email || !message) {
        response.status(400).json({ 
          error: "Missing required fields: name, email, and message are required" 
        });
        return;
      }

      // Create transporter with Zoho SMTP
      const transporter = nodemailer.createTransport({
        host: "smtp.zoho.com",
        port: 587,
        secure: false, // Use TLS
        auth: {
          user: zohoEmail.value(),
          pass: zohoPassword.value(),
        },
        tls: {
          rejectUnauthorized: false,
        },
      });

      // Email content
      const mailOptions = {
        from: `"Dhrudhi Contact Form" <${zohoEmail.value()}>`,
        to: zohoEmail.value(), // Send to support@dhrudhi.in
        replyTo: email, // Allow replies to the contact form sender
        subject: `New Contact Form Message from ${name}`,
        html: `
          <h2>New Contact Form Submission</h2>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          ${phone ? `<p><strong>Phone:</strong> ${phone}</p>` : ""}
          <p><strong>Message:</strong></p>
          <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin-top: 10px;">
            ${message.replace(/\n/g, "<br>")}
          </div>
          <hr>
          <p style="font-size: 12px; color: #666;">
            This email was sent from the Dhrudhi website contact form.
          </p>
        `,
        text: `
          New Contact Form Submission
          
          Name: ${name}
          Email: ${email}
          ${phone ? `Phone: ${phone}\n` : ""}
          Message: ${message}
          
          ---
          This email was sent from the Dhrudhi website contact form.
        `,
      };

      // Send email
      await transporter.sendMail(mailOptions);
      
      logger.info("Contact form email sent successfully", {
        from: email,
        name: name,
        timestamp: new Date().toISOString(),
      });

      response.status(200).json({
        success: true,
        message: "Email sent successfully!",
      });
    } catch (error) {
      logger.error("Error sending contact form email:", error);
      response.status(500).json({
        success: false,
        error: "Failed to send email. Please try again later.",
      });
    }
  }
);
