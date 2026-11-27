import test from "node:test";
import assert from "node:assert/strict";
import {registerClientSchema} from "../src/schemas/clientSchema.js";
const client={fullName:"Cliente Exemplo",email:"cliente@example.test",password:"123456",confirmPassword:"123456"};
test("cadastro aceita dados mínimos e telefone opcional",()=>{assert.ok(registerClientSchema.safeParse(client).success);assert.ok(registerClientSchema.safeParse({...client,phone:""}).success);assert.ok(registerClientSchema.safeParse({...client,phone:"(41) 99999-9999"}).success);assert.equal(registerClientSchema.safeParse({...client,phone:"123"}).success,false);});
test("cadastro rejeita email inválido e confirmação divergente",()=>{assert.equal(registerClientSchema.safeParse({...client,email:"incorreto"}).success,false);assert.equal(registerClientSchema.safeParse({...client,confirmPassword:"654321"}).success,false);});
