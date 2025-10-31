import { Sequelize, DataTypes } from "sequelize";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const basename = path.basename(__filename);

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    dialect: "postgres",
    logging: false,
  }
);

const db = {};

const files = fs.readdirSync(__dirname).filter(
  (file) => file !== basename && file.endsWith(".js")
);

for (const file of files) {
  const modulePath = pathToFileURL(path.join(__dirname, file)).href;
  const imported = await import(modulePath);
  const model = imported.default(sequelize, DataTypes);
  const modelName = model.name || path.basename(file, ".js");
  db[modelName] = model;
}

Object.keys(db).forEach((modelName) => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

export default db;
