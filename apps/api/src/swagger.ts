import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'PropertySphere API',
      version: '1.0.0',
      description: 'API documentation for PropertySphere platform',
    },
    servers: [
      {
        url: 'http://localhost:5050',
      },
    ],
  },
  apis: ['./src/routes/*.ts'], // Path to the API routes
};

export const swaggerSpec = swaggerJsdoc(options);