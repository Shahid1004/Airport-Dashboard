const express = require("express");
const connectDB = require("./config/db");
const cors = require("cors");
const readingRoutes = require("./routes/readingRoutes");
const app = express();

// ✅ MODELS
const Alert = require("./models/Alert");
const User = require("./models/User");
const Utility = require("./models/Utility");
const SensorData = require("./models/SensorData");

// ✅ EMAIL
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: "shahidbasha357@gmail.com",
        pass: "fchm pgqo ulzy bldi"
    }
});

// ✅ CONNECT DB
connectDB();

// ✅ MIDDLEWARE
app.use(cors());
app.use(express.json());

// ════════════════════════════════════════════════════════════════════════════════════
// ROUTES
// ════════════════════════════════════════════════════════════════════════════════════

app.use("/api/readings", readingRoutes);
app.use("/utilities", require("./routes/utilityRoutes"));
app.use("/alerts", require("./routes/alertRoutes"));
app.use("/maintenance", require("./routes/maintenanceRoutes"));
app.use("/auth", require("./routes/authRoutes"));
app.use("/reports", require("./routes/reportRoutes"));

// ════════════════════════════════════════════════════════════════════════════════════
// AUTO-UPDATE + ALERT + EMAIL SYSTEM
// ════════════════════════════════════════════════════════════════════════════════════

setInterval(async () => {
    try {
        const utilities = await Utility.find();

        // ✅ Fetch Admin + Manager emails ONLY ONCE
        const users = await User.find({
            role: { $in: ["admin", "manager"] }
        });

        const emails = users.map(user => user.email);

        for (let u of utilities) {

            // 🔄 Update usage
            u.usage =Math.floor(Math.random() * 100); 

            // 🔄 Update status
            if (u.usage > 80) u.status = "Warning";
            else if (u.usage < 20) u.status = "Offline";
            else u.status = "Online";

            await u.save();

            // 📊 Save sensor data
            const sensorData = new SensorData({
                utility: u.name,
                energy: u.usage,
                temperature: 20 + Math.random() * 10,
                power: 1800 + Math.random() * 600
            });

            await sensorData.save();

            // 🚨 ALERT CHECK
            if (u.usage > 80) {

                // Prevent duplicate alerts
                const existingAlert = await Alert.findOne({
                    utility: u.name,
                    status: "Active"
                });

                if (!existingAlert) {

                    // ✅ Save alert in DB
                    const alert = new Alert({
                        utility: u.name,
                        message: `${u.name} exceeded limit with ${u.usage}%`,
                        level: "High"
                    });

                    await alert.save();

                    // ✅ Send email (only if users exist)
                    if (emails.length > 0) {
                        await transporter.sendMail({
                            to: emails,
                            subject: "🚨 Utility Limit Exceeded",
                            html: `
                                <h3>Utility Alert</h3>
                                <p><b>${u.name}</b> exceeded threshold.</p>
                                <p>Current Usage: ${u.usage}%</p>
                            `
                        });

                        console.log("✅ Alert + Email Sent");
                    } else {
                        console.log("⚠️ No Admin/Manager emails found");
                    }
                    
                }
            }
            if (u.usage <= 80) {
    await Alert.updateMany(
        { utility: u.name, status: "Active" },
        { status: "Resolved" }
    );
}
        }
        console.log("[Auto-Update] Utility data updated");

    } catch (err) {
        console.error("Auto-update error:", err);
    }
}, 10000);

// ════════════════════════════════════════════════════════════════════════════════════
// HEALTH CHECK
// ════════════════════════════════════════════════════════════════════════════════════

app.get("/health", (req, res) => {
    res.json({ status: "API running", timestamp: new Date() });
});

// ════════════════════════════════════════════════════════════════════════════════════
// START SERVER
// ════════════════════════════════════════════════════════════════════════════════════

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`✓ Server running on port ${PORT}`);
    console.log(`✓ Database connected`);
    console.log(`✓ API ready for requests`);
});