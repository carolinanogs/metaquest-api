export const openApiDocument = {
  openapi: "3.0.3",
  info: {
    title: "MetaQuest Backend API",
    version: "1.0.0",
    description: "API REST para autenticacao, perfil e metas do MetaQuest.",
  },
  servers: [
    {
      url: "/",
      description: "Servidor atual",
    },
  ],
  tags: [
    { name: "Health", description: "Status da API" },
    { name: "Auth", description: "Autenticacao e conta do usuario" },
    { name: "Profile", description: "Perfil, progresso e conquistas" },
    { name: "Goals", description: "Metas diarias e de longo prazo" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    parameters: {
      GoalId: {
        name: "id",
        in: "path",
        required: true,
        schema: { type: "string", format: "uuid" },
        description: "ID da meta.",
      },
    },
    responses: {
      BadRequest: {
        description: "Requisicao invalida",
        content: {
          "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } },
        },
      },
      Unauthorized: {
        description: "Token ausente, invalido ou expirado",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ErrorResponse" },
            example: { message: "Sessao invalida ou expirada." },
          },
        },
      },
      NotFound: {
        description: "Recurso nao encontrado",
        content: {
          "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } },
        },
      },
      Conflict: {
        description: "Conflito com recurso existente",
        content: {
          "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } },
        },
      },
    },
    schemas: {
      ErrorResponse: {
        type: "object",
        properties: {
          message: { type: "string", example: "Erro interno do servidor." },
        },
      },
      MessageResponse: {
        type: "object",
        properties: {
          message: { type: "string", example: "Operacao realizada com sucesso." },
        },
      },
      User: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          name: { type: "string", example: "Usuario Teste" },
          email: { type: "string", format: "email", example: "teste@metaquest.com" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      AuthResponse: {
        type: "object",
        properties: {
          user: { $ref: "#/components/schemas/User" },
          token: { type: "string", description: "JWT para usar no header Authorization." },
        },
      },
      RegisterRequest: {
        type: "object",
        required: ["name", "email", "password"],
        properties: {
          name: { type: "string", example: "Usuario Teste" },
          email: { type: "string", format: "email", example: "teste@metaquest.com" },
          password: { type: "string", minLength: 6, example: "123456" },
        },
      },
      LoginRequest: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", format: "email", example: "teste@metaquest.com" },
          password: { type: "string", example: "123456" },
        },
      },
      ForgotPasswordRequest: {
        type: "object",
        required: ["email"],
        properties: {
          email: { type: "string", format: "email", example: "teste@metaquest.com" },
        },
      },
      ForgotPasswordResponse: {
        type: "object",
        properties: {
          exists: { type: "boolean", example: true },
          message: { type: "string", example: "Enviamos instrucoes para recuperar sua senha." },
        },
      },
      ChangePasswordRequest: {
        type: "object",
        required: ["currentPassword", "newPassword", "confirmPassword"],
        properties: {
          currentPassword: { type: "string", example: "123456" },
          newPassword: { type: "string", minLength: 6, example: "novaSenha123" },
          confirmPassword: { type: "string", minLength: 6, example: "novaSenha123" },
        },
      },
      CategoryCounts: {
        type: "object",
        properties: {
          pessoal: { type: "integer", example: 0 },
          profissional: { type: "integer", example: 0 },
          estudos: { type: "integer", example: 1 },
          saude: { type: "integer", example: 0 },
          financas: { type: "integer", example: 0 },
          habitos: { type: "integer", example: 0 },
          projetos: { type: "integer", example: 0 },
        },
      },
      Achievement: {
        type: "object",
        properties: {
          id: { type: "string", example: "first_goal" },
          title: { type: "string", example: "Primeira Meta" },
          description: { type: "string", example: "Concluiu sua primeira meta" },
          unlockedAt: { type: "string", format: "date-time" },
        },
      },
      Profile: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          name: { type: "string", example: "Usuario Teste" },
          email: { type: "string", format: "email", example: "teste@metaquest.com" },
          createdAt: { type: "string", format: "date-time" },
          level: { type: "integer", example: 1 },
          xp: { type: "integer", example: 10 },
          completedGoals: { type: "integer", example: 1 },
          streak: { type: "integer", example: 1 },
          bestStreak: { type: "integer", example: 1 },
          completedByCategory: { $ref: "#/components/schemas/CategoryCounts" },
          completedLongTerm: { type: "integer", example: 0 },
          totalGoals: { type: "integer", example: 3 },
          achievements: {
            type: "array",
            items: { $ref: "#/components/schemas/Achievement" },
          },
        },
      },
      UpdateProfileRequest: {
        type: "object",
        required: ["name", "email"],
        properties: {
          name: { type: "string", example: "Usuario Teste" },
          email: { type: "string", format: "email", example: "teste@metaquest.com" },
        },
      },
      GoalType: {
        type: "string",
        enum: ["diaria", "longo_prazo"],
        example: "diaria",
      },
      GoalCategory: {
        type: "string",
        enum: ["pessoal", "profissional", "estudos", "saude", "financas", "habitos", "projetos"],
        example: "estudos",
      },
      GoalDifficulty: {
        type: "string",
        enum: ["facil", "media", "dificil"],
        example: "facil",
      },
      GoalStatus: {
        type: "string",
        enum: ["nao_iniciada", "em_andamento", "concluida"],
        example: "nao_iniciada",
      },
      Goal: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          userId: { type: "string", format: "uuid" },
          title: { type: "string", example: "Estudar 1 hora" },
          description: { type: "string", nullable: true, example: "Revisar fundamentos" },
          category: { $ref: "#/components/schemas/GoalCategory" },
          type: { $ref: "#/components/schemas/GoalType" },
          difficulty: { $ref: "#/components/schemas/GoalDifficulty" },
          xp: { type: "integer", example: 10 },
          startDate: { type: "string", format: "date-time" },
          endDate: { type: "string", format: "date-time", nullable: true },
          progress: { type: "integer", minimum: 0, maximum: 100, example: 0 },
          status: { $ref: "#/components/schemas/GoalStatus" },
          lastResetDate: { type: "string", example: "2026-06-27" },
          lastCompletedDate: { type: "string", format: "date-time", nullable: true },
          completedDates: {
            type: "array",
            items: { type: "string", example: "2026-06-27" },
          },
          completedAt: { type: "string", format: "date-time", nullable: true },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      CreateGoalRequest: {
        type: "object",
        required: ["title", "category", "type", "difficulty"],
        properties: {
          title: { type: "string", example: "Estudar 1 hora" },
          description: { type: "string", example: "Revisar fundamentos" },
          category: { $ref: "#/components/schemas/GoalCategory" },
          type: { $ref: "#/components/schemas/GoalType" },
          difficulty: { $ref: "#/components/schemas/GoalDifficulty" },
          endDate: {
            type: "string",
            format: "date",
            description: "Obrigatorio quando type for longo_prazo.",
            example: "2026-08-30",
          },
        },
      },
      UpdateGoalRequest: {
        type: "object",
        properties: {
          title: { type: "string", example: "Estudar 2 horas" },
          description: { type: "string", nullable: true, example: "Revisar TypeScript" },
          category: { $ref: "#/components/schemas/GoalCategory" },
          difficulty: { $ref: "#/components/schemas/GoalDifficulty" },
          endDate: { type: "string", format: "date", example: "2026-08-30" },
          progress: { type: "integer", minimum: 0, maximum: 100, example: 50 },
        },
      },
      SetGoalProgressRequest: {
        type: "object",
        required: ["progress"],
        properties: {
          progress: { type: "integer", minimum: 0, maximum: 100, example: 50 },
        },
      },
      GoalWithProfileResponse: {
        type: "object",
        properties: {
          goal: { $ref: "#/components/schemas/Goal" },
          profile: {
            type: "object",
            description: "Perfil atualizado apos a conclusao da meta.",
          },
        },
      },
    },
  },
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Verifica se a API esta online",
        responses: {
          "200": {
            description: "API online",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    status: { type: "string", example: "ok" },
                    service: { type: "string", example: "metaquest-backend" },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Cria uma conta",
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/RegisterRequest" } },
          },
        },
        responses: {
          "201": {
            description: "Conta criada",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/AuthResponse" } },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "409": { $ref: "#/components/responses/Conflict" },
        },
      },
    },
    "/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Autentica um usuario",
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/LoginRequest" } },
          },
        },
        responses: {
          "200": {
            description: "Login realizado",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/AuthResponse" } },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "401": { $ref: "#/components/responses/Unauthorized" },
        },
      },
    },
    "/auth/logout": {
      post: {
        tags: ["Auth"],
        summary: "Realiza logout no cliente",
        responses: {
          "200": {
            description: "Logout realizado",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/MessageResponse" } },
            },
          },
        },
      },
    },
    "/auth/me": {
      get: {
        tags: ["Auth"],
        summary: "Retorna o usuario autenticado",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Usuario autenticado",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/User" } },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
    },
    "/auth/forgot-password": {
      post: {
        tags: ["Auth"],
        summary: "Solicita recuperacao de senha",
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/ForgotPasswordRequest" } },
          },
        },
        responses: {
          "200": {
            description: "Resultado da solicitacao",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/ForgotPasswordResponse" } },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
        },
      },
    },
    "/auth/change-password": {
      post: {
        tags: ["Auth"],
        summary: "Altera a senha do usuario autenticado",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/ChangePasswordRequest" } },
          },
        },
        responses: {
          "200": {
            description: "Senha alterada",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/MessageResponse" } },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "401": { $ref: "#/components/responses/Unauthorized" },
        },
      },
    },
    "/profile": {
      get: {
        tags: ["Profile"],
        summary: "Retorna o perfil do usuario",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Perfil do usuario",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Profile" } },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
        },
      },
      patch: {
        tags: ["Profile"],
        summary: "Atualiza nome e e-mail do usuario",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/UpdateProfileRequest" } },
          },
        },
        responses: {
          "200": {
            description: "Usuario atualizado",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/User" } },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "409": { $ref: "#/components/responses/Conflict" },
        },
      },
    },
    "/goals": {
      get: {
        tags: ["Goals"],
        summary: "Lista metas do usuario",
        description: "Antes de retornar, o backend reseta metas diarias quando a data muda.",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Lista de metas",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Goal" },
                },
              },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
        },
      },
      post: {
        tags: ["Goals"],
        summary: "Cria uma meta",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/CreateGoalRequest" } },
          },
        },
        responses: {
          "201": {
            description: "Meta criada",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Goal" } },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "401": { $ref: "#/components/responses/Unauthorized" },
        },
      },
    },
    "/goals/{id}": {
      patch: {
        tags: ["Goals"],
        summary: "Atualiza uma meta",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/GoalId" }],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/UpdateGoalRequest" } },
          },
        },
        responses: {
          "200": {
            description: "Meta atualizada",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Goal" } },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
      delete: {
        tags: ["Goals"],
        summary: "Remove uma meta",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/GoalId" }],
        responses: {
          "200": {
            description: "Meta removida",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/MessageResponse" } },
            },
          },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
    },
    "/goals/{id}/complete-daily": {
      post: {
        tags: ["Goals"],
        summary: "Alterna conclusao da meta diaria no dia atual",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/GoalId" }],
        responses: {
          "200": {
            description: "Meta diaria atualizada",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/GoalWithProfileResponse" } },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
    },
    "/goals/{id}/complete-long-term": {
      post: {
        tags: ["Goals"],
        summary: "Conclui uma meta de longo prazo",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/GoalId" }],
        responses: {
          "200": {
            description: "Meta de longo prazo concluida",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/GoalWithProfileResponse" } },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
    },
    "/goals/{id}/progress": {
      patch: {
        tags: ["Goals"],
        summary: "Atualiza somente o progresso da meta",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/GoalId" }],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/SetGoalProgressRequest" } },
          },
        },
        responses: {
          "200": {
            description: "Progresso atualizado",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Goal" } },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "401": { $ref: "#/components/responses/Unauthorized" },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
    },
  },
} as const;
