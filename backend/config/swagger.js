
const swaggerJsdoc = require("swagger-jsdoc");

const options = {
    definition: {
        openapi: "3.0.0",

        info: {
            title: "Expense Tracker API",
            version: "1.0.0",
            description: "API documentation for Expense Tracker application"
        },

        servers: [
            {
                url: "http://localhost:3000",
                description: "Local Development Server"
            },
            {
                url: "https://expense-tracker-91r5.onrender.com",
                description: "Production Server"
            }
        ],

        components: {
            securitySchemes: {
                BearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT"
                }
            }
        }
    },

    apis: ["./routes/*.js"]
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
