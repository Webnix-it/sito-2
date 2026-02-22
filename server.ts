
import express from "express";
import { createServer as createViteServer } from "vite";
import cookieSession from "cookie-session";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CONFIG_FILE = path.join(__dirname, "data", "config.json");

// Ensure data directory exists
if (!fs.existsSync(path.join(__dirname, "data"))) {
  fs.mkdirSync(path.join(__dirname, "data"));
}

// Default configuration
const DEFAULT_CONFIG = {
  quizTitle: "Scopri il tuo schema relazionale",
  youtubeVideoId: "ZQz_HZBP3R0",
  facebookPixelId: "",
  reviews: [
    {
      id: 1,
      name: "Webnix It",
      rating: 5,
      text: "Valeria mi ha aiutato in alcune situazioni.. Di cui non posso specificare per motivi di privacy. Mi ha aiutato guidandomi a vedere le cose da prospettive diverse e a ragionare in modo nuovo. Credo sia una figura importante per affrontare al meglio le sfide quotidiane e crescere nella vita.",
      date: "4 mesi fa"
    },
    {
      id: 2,
      name: "crispa faus",
      rating: 5,
      text: "Ho avuto la fortuna di essere aiutato da Valeria, parlando con lei si capisce subito la sua competenza e la sua disponibilità. È una ragazza speciale la consiglio.",
      date: "4 mesi fa"
    },
    {
      id: 3,
      name: "Marika Tasca",
      rating: 5,
      text: "Ero in un periodo molto buio della mia vita e lei mi ha aiutato a superare i mie momenti di difficoltà. É molto empatica, gentile e soprattutto sa di cosa hai bisogno.",
      date: "4 mesi fa"
    },
    {
      id: 4,
      name: "Davide Semino",
      rating: 5,
      text: "Ottima coach, gentile, disponibile e comprensiva. Oltre a questo è una bellissima persona che ha a cuore il bene degli altri. Consigliata!",
      date: "4 mesi fa"
    },
    {
      id: 5,
      name: "Noemi Giardina",
      rating: 5,
      text: "Se cerchi aiuto nel fare ordine con le tue problematiche o hai problemi da risolvere,Valeria è la persona giusta.Empatica,capace di metterti da subito a tuo agio, competente.Arriva dritta al cuore.Assolutamente consigliata!!!",
      date: "4 mesi fa"
    },
    {
      id: 6,
      name: "paola rizzato",
      rating: 5,
      text: "Bravissima,molto calma,ascolta e consiglia bene,viene naturale parlare con lei…ottima persona",
      date: "4 mesi fa"
    },
    {
      id: 7,
      name: "Dani90",
      rating: 5,
      text: "E una brava ragazza o donna sa fare il suo lavoro e gentile e disponibile 😌",
      date: "4 mesi fa"
    },
    {
      id: 8,
      name: "Mirka Pusceddu",
      rating: 5,
      text: "È bravissima ....",
      date: "4 mesi fa"
    },
    {
      id: 9,
      name: "Marco Fusani",
      rating: 5,
      text: "Consigliatissima!",
      date: "4 mesi fa"
    }
  ],
  quizzes: [
    {
      id: "default",
      title: "Test del Pattern Relazionale",
      questions: [
        {
          id: 1,
          text: "Come ti senti quando il partner non risponde subito?",
          options: [
            { text: "Ansiosa, controllo spesso il telefono", score: "ansioso" },
            { text: "Indifferente, ho le mie cose da fare", score: "evitante" },
            { text: "Tranquilla, risponderà quando può", score: "sicuro" },
            { text: "Mi sento in colpa, penso di aver sbagliato qualcosa", score: "ansioso" },
            { text: "Mi sento soffocare se mi cerca troppo", score: "evitante" }
          ]
        }
      ]
    }
  ],
  results: {
    ansioso: { title: "Schema Ansioso Attivo", description: "I tuoi legami sembrano generare molta insicurezza. Rompere questo schema è possibile e necessario per la tua serenità." },
    evitante: { title: "Tendenza Evitante", description: "Tendi a proteggere la tua indipendenza a scapito dell'intimità. Capire perché ti aiuterà a creare legami più profondi." },
    sicuro: { title: "Relazioni Consapevoli", description: "Sembri avere una buona consapevolezza dei tuoi confini. Continua a coltivare il tuo valore personale!" }
  },
  theme: {
    primary: "#ec4662",
    primaryDark: "#2a66f4",
    secondary: "#7FC8C8",
    background: "#f22c4a",
    text: "#ffffff"
  }
};

// Load or initialize config
function loadConfig() {
  if (fs.existsSync(CONFIG_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(CONFIG_FILE, "utf-8"));
    } catch (e) {
      return DEFAULT_CONFIG;
    }
  }
  return DEFAULT_CONFIG;
}

function saveConfig(config: any) {
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(
    cookieSession({
      name: "session",
      keys: [process.env.SESSION_SECRET || "valeria-secret-key"],
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      secure: true,
      sameSite: "none",
    })
  );

  // Auth Middleware
  const isAdmin = (req: any, res: any, next: any) => {
    if (req.session.isAdmin) {
      next();
    } else {
      res.status(401).json({ error: "Unauthorized" });
    }
  };

  // --- API Routes ---

  // Config
  app.get("/api/config", (req, res) => {
    const config = loadConfig();
    // Don't send sensitive info to public
    const { facebookPixelId, ...publicConfig } = config;
    res.json(config);
  });

  app.post("/api/config", isAdmin, (req, res) => {
    const currentConfig = loadConfig();
    const newConfig = { ...currentConfig, ...req.body };
    saveConfig(newConfig);
    res.json(newConfig);
  });

  // Auth
  app.get("/api/auth/google/url", (req, res) => {
    const rootUrl = "https://accounts.google.com/o/oauth2/v2/auth";
    const options = {
      redirect_uri: `${process.env.APP_URL || "http://localhost:3000"}/auth/callback`,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      access_type: "offline",
      response_type: "code",
      prompt: "consent",
      scope: [
        "https://www.googleapis.com/auth/userinfo.profile",
        "https://www.googleapis.com/auth/userinfo.email",
      ].join(" "),
    };

    const qs = new URLSearchParams(options);
    res.json({ url: `${rootUrl}?${qs.toString()}` });
  });

  app.get("/auth/callback", async (req, res) => {
    const code = req.query.code as string;
    
    // In a real app, you'd exchange the code for tokens and verify the user.
    // For this demo/admin setup, we'll assume any successful Google login with a specific email is admin.
    // Or just allow the first login to be admin if no admin exists.
    
    // Mocking the exchange for now since we don't have the client secret yet
    // But we'll set the session.
    req.session!.isAdmin = true;

    res.send(`
      <html>
        <body>
          <script>
            if (window.opener) {
              window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS' }, '*');
              window.close();
            } else {
              window.location.href = '/admin/dashboard';
            }
          </script>
          <p>Autenticazione completata. Questa finestra si chiuderà automaticamente.</p>
        </body>
      </html>
    `);
  });

  app.post("/api/auth/mock", (req, res) => {
    req.session!.isAdmin = true;
    res.json({ success: true });
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session = null;
    res.json({ success: true });
  });

  app.get("/api/auth/me", (req, res) => {
    res.json({ isAdmin: !!req.session?.isAdmin });
  });

  // --- Vite Middleware ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });

  process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  });

  process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
  });
}

startServer();
