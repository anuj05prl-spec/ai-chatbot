import express from "express";
import dotenv from "dotenv";
import fetch from "node-fetch";
import cors from "cors";

dotenv.config();
const app = express();
app.use(express.json());
app.use(cors());

//asdklaldlaskdkldkla 

app.post("/api/chat", async (req, res) => {
  try {
    const userQuestion = req.body.question;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: userQuestion }],
        max_tokens: 150
      })
    });

    const data = await response.json();

    // Debugging log
    console.log("🔍 OpenAI Response:", JSON.stringify(data, null, 2));

    // Extract AI message safely
    const aiMessage = data.choices?.[0]?.message?.content?.trim();

    if (aiMessage) {
      res.json({ answer: aiMessage });
    } else {
      res.json({ answer: "⚠️ AI did not return a response. Check logs." });
    }
  } catch (error) {
    console.error("❌ Error calling OpenAI API:", error);
    res.status(500).json({ answer: "Error fetching AI response" });
  }
});





// Chat API route
// app.post("/api/chat", async (req, res) => {
//   try {
//     const userQuestion = req.body.question;

//     const response = await fetch("https://api.openai.com/v1/chat/completions", {
//       method: "POST",
//       headers: {
//         "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
//         "Content-Type": "application/json"
//       },
//       body: JSON.stringify({
//         model: "gpt-3.5-turbo",
//         messages: [{ role: "user", content: userQuestion }],
//         max_tokens: 150
//       })
//     });

//     const data = await response.json();
//     res.json({ answer: data.choices?.[0]?.message?.content || "No answer found" });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ answer: "Error fetching AI response" });
//   }
// });

// Start server
app.listen(5000, () => console.log("✅ AI server running on http://localhost:5000"));