import { z } from "zod";

export const registerClientSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(3, "Informe seu nome completo."),

    email: z
      .string()
      .email("Informe um e-mail válido."),

    phone: z.string().refine(value => !value || value.replace(/\D/g, "").length >= 10, "Informe um telefone válido.").optional(),

    password: z
      .string()
      .min(6, "A senha deve ter pelo menos 6 caracteres."),

    confirmPassword: z
      .string()
      .min(6, "Confirme sua senha."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não conferem.",
    path: ["confirmPassword"],
  });