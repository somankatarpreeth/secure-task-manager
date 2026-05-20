const swaggerDocument = {
  openapi: "3.0.0",
  info: {
    title: "SyncTask Manager REST API",
    version: "1.0.0",
    description: "Highly secure, role-restricted REST API with JWT Authentication and Task CRUD Management.",
    contact: {
      name: "API Support",
      email: "support@synctask.com"
    }
  },
  servers: [
    {
      url: "http://localhost:5000",
      description: "Development local server"
    }
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Input your authentication JWT token to authorize requests. Format: 'Bearer <token>'"
      }
    },
    schemas: {
      User: {
        type: "object",
        properties: {
          id: { type: "integer", example: 2 },
          name: { type: "string", example: "John Doe" },
          email: { type: "string", format: "email", example: "user@synctask.com" },
          role: { type: "string", enum: ["user", "admin"], example: "user" },
          createdAt: { type: "string", format: "date-time", example: "2026-05-20T12:00:00Z" }
        }
      },
      Task: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          title: { type: "string", example: "Design System Architecture" },
          description: { type: "string", example: "Establish structural diagrams and folders." },
          status: { type: "string", enum: ["pending", "in_progress", "completed"], example: "completed" },
          priority: { type: "string", enum: ["low", "medium", "high"], example: "high" },
          dueDate: { type: "string", format: "date", example: "2026-05-22" },
          userId: { type: "integer", example: 2 },
          createdAt: { type: "string", format: "date-time", example: "2026-05-19T10:00:00Z" },
          updatedAt: { type: "string", format: "date-time", example: "2026-05-20T14:00:00Z" }
        }
      },
      ValidationError: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          error: { type: "string", example: "Validation failed." },
          details: {
            type: "array",
            items: {
              type: "object",
              properties: {
                field: { type: "string", example: "email" },
                message: { type: "string", example: "'email' must be a valid email address." }
              }
            }
          }
        }
      },
      StandardError: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          error: { type: "string", example: "Access denied. Invalid or expired signature." }
        }
      }
    }
  },
  security: [
    {
      BearerAuth: []
    }
  ],
  paths: {
    "/api/v1/auth/register": {
      post: {
        summary: "Register a new user account",
        tags: ["Authentication"],
        security: [], // No JWT needed
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "email", "password"],
                properties: {
                  name: { type: "string", example: "John Doe", minLength: 2 },
                  email: { type: "string", format: "email", example: "user@synctask.com" },
                  password: { 
                    type: "string", 
                    format: "password", 
                    example: "UserPass123!",
                    description: "Must be min 8 chars, and contain at least 1 uppercase, 1 lowercase, 1 number, and 1 special symbol." 
                  },
                  role: { type: "string", enum: ["user", "admin"], default: "user", example: "user" }
                }
              }
            }
          }
        },
        responses: {
          201: {
            description: "User registered successfully, returning profile details and JWT token.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Account registered successfully." },
                    token: { type: "string", example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." },
                    user: { $ref: "#/components/schemas/User" }
                  }
                }
              }
            }
          },
          400: {
            description: "Validation failure (bad formatting, weak password).",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ValidationError" } } }
          },
          409: {
            description: "Conflict (email address already registered).",
            content: { "application/json": { schema: { $ref: "#/components/schemas/StandardError" } } }
          }
        }
      }
    },
    "/api/v1/auth/login": {
      post: {
        summary: "Authenticate user and fetch token",
        tags: ["Authentication"],
        security: [], // No JWT needed
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", format: "email", example: "user@synctask.com" },
                  password: { type: "string", format: "password", example: "UserPass123!" }
                }
              }
            }
          }
        },
        responses: {
          200: {
            description: "Success. Credentials verified.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Authentication successful." },
                    token: { type: "string", example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." },
                    user: { $ref: "#/components/schemas/User" }
                  }
                }
              }
            }
          },
          400: {
            description: "Bad formatting request.",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ValidationError" } } }
          },
          401: {
            description: "Unauthorized (incorrect email or password).",
            content: { "application/json": { schema: { $ref: "#/components/schemas/StandardError" } } }
          }
        }
      }
    },
    "/api/v1/auth/profile": {
      get: {
        summary: "Get profile details of the logged in user",
        tags: ["Authentication"],
        responses: {
          200: {
            description: "Profile details retrieved.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    user: { $ref: "#/components/schemas/User" }
                  }
                }
              }
            }
          },
          401: {
            description: "Invalid/expired JWT credentials.",
            content: { "application/json": { schema: { $ref: "#/components/schemas/StandardError" } } }
          }
        }
      }
    },
    "/api/v1/tasks": {
      get: {
        summary: "Get tasks listing (with search, filtering, and pagination)",
        tags: ["Tasks"],
        parameters: [
          { name: "status", in: "query", schema: { type: "string", enum: ["pending", "in_progress", "completed"] }, description: "Filter by status" },
          { name: "priority", in: "query", schema: { type: "string", enum: ["low", "medium", "high"] }, description: "Filter by priority" },
          { name: "search", in: "query", schema: { type: "string" }, description: "Search term matching title/description" },
          { name: "sortBy", in: "query", schema: { type: "string", default: "createdAt" }, description: "Sort column field" },
          { name: "sortOrder", in: "query", schema: { type: "string", enum: ["asc", "desc"], default: "desc" }, description: "Sort order direction" },
          { name: "page", in: "query", schema: { type: "integer", default: 1 }, description: "Page number index" },
          { name: "limit", in: "query", schema: { type: "integer", default: 10 }, description: "Records returned limit size" },
          { name: "userId", in: "query", schema: { type: "integer" }, description: "Admin-only filter: target specific user ID tasks" }
        ],
        responses: {
          200: {
            description: "Tasks fetched successfully.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    tasks: { type: "array", items: { $ref: "#/components/schemas/Task" } },
                    pagination: {
                      type: "object",
                      properties: {
                        total: { type: "integer", example: 3 },
                        page: { type: "integer", example: 1 },
                        limit: { type: "integer", example: 10 },
                        totalPages: { type: "integer", example: 1 }
                      }
                    }
                  }
                }
              }
            }
          },
          401: {
            description: "Authentication failed.",
            content: { "application/json": { schema: { $ref: "#/components/schemas/StandardError" } } }
          }
        }
      },
      post: {
        summary: "Create a new task",
        tags: ["Tasks"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["title", "dueDate"],
                properties: {
                  title: { type: "string", example: "Prepare deployment configurations", minLength: 3 },
                  description: { type: "string", example: "Establish multi-environment env scripts.", maxLength: 500 },
                  status: { type: "string", enum: ["pending", "in_progress", "completed"], default: "pending" },
                  priority: { type: "string", enum: ["low", "medium", "high"], default: "medium" },
                  dueDate: { type: "string", format: "date", example: "2026-05-25" }
                }
              }
            }
          }
        },
        responses: {
          201: {
            description: "Task created successfully.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Task created successfully." },
                    task: { $ref: "#/components/schemas/Task" }
                  }
                }
              }
            }
          },
          400: {
            description: "Validation error.",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ValidationError" } } }
          },
          401: {
            description: "Authentication failed.",
            content: { "application/json": { schema: { $ref: "#/components/schemas/StandardError" } } }
          }
        }
      }
    },
    "/api/v1/tasks/{id}": {
      get: {
        summary: "Get a specific task details",
        tags: ["Tasks"],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "integer" }, description: "Task ID" }
        ],
        responses: {
          200: {
            description: "Task record details found.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    task: { $ref: "#/components/schemas/Task" }
                  }
                }
              }
            }
          },
          401: {
            description: "Authentication failed.",
            content: { "application/json": { schema: { $ref: "#/components/schemas/StandardError" } } }
          },
          403: {
            description: "Access Forbidden (trying to read another user's task).",
            content: { "application/json": { schema: { $ref: "#/components/schemas/StandardError" } } }
          },
          404: {
            description: "Task not found.",
            content: { "application/json": { schema: { $ref: "#/components/schemas/StandardError" } } }
          }
        }
      },
      put: {
        summary: "Modify fields of a task",
        tags: ["Tasks"],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "integer" }, description: "Task ID" }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  title: { type: "string", example: "Prepare production configurations" },
                  description: { type: "string", example: "Update environment variables." },
                  status: { type: "string", enum: ["pending", "in_progress", "completed"] },
                  priority: { type: "string", enum: ["low", "medium", "high"] },
                  dueDate: { type: "string", format: "date", example: "2026-05-28" }
                }
              }
            }
          }
        },
        responses: {
          200: {
            description: "Task edited successfully.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Task updated successfully." },
                    task: { $ref: "#/components/schemas/Task" }
                  }
                }
              }
            }
          },
          400: {
            description: "Validation error.",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ValidationError" } } }
          },
          401: {
            description: "Authentication failed.",
            content: { "application/json": { schema: { $ref: "#/components/schemas/StandardError" } } }
          },
          403: {
            description: "Access Forbidden (trying to edit another user's task).",
            content: { "application/json": { schema: { $ref: "#/components/schemas/StandardError" } } }
          },
          404: {
            description: "Task not found.",
            content: { "application/json": { schema: { $ref: "#/components/schemas/StandardError" } } }
          }
        }
      },
      delete: {
        summary: "Delete a task from database",
        tags: ["Tasks"],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "integer" }, description: "Task ID" }
        ],
        responses: {
          200: {
            description: "Task deleted successfully.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Task with ID 2 was deleted successfully." }
                  }
                }
              }
            }
          },
          401: {
            description: "Authentication failed.",
            content: { "application/json": { schema: { $ref: "#/components/schemas/StandardError" } } }
          },
          403: {
            description: "Access Forbidden (trying to delete another user's task).",
            content: { "application/json": { schema: { $ref: "#/components/schemas/StandardError" } } }
          },
          404: {
            description: "Task not found.",
            content: { "application/json": { schema: { $ref: "#/components/schemas/StandardError" } } }
          }
        }
      }
    }
  }
};

module.exports = swaggerDocument;
