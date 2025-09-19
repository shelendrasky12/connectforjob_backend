import { Sequelize } from "sequelize";

export const sequelize = new Sequelize("connectforjob","root","admin1234", {
    host: "localhost",
    dialect: "mysql",
});

export const connectDB  =  async () => {
    try{
        await sequelize.authenticate();
        console.log("Database connected");
    }
    catch(error){
        console.error("Database connection failed:", error);
    }
}