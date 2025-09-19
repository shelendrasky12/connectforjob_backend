import app from './app.js';
import {connectDB, sequelize} from './config/database.js';
import { config } from "dotenv";

config();

const PORT = process.env.PORT || 5011;

// ✅ sync models with DB
await sequelize.sync(); 

app.listen(PORT, async () => {
  await connectDB();
  console.log(`Server is listning http://localhost:${PORT}`);
});


