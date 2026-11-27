import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, appendFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Timestamp, GeoPoint } from "firebase-admin/firestore";
import { encodeValue, decodeValue, writeBackup, readBackup } from "../scripts/backup.js";
test("backup preserva tipos Firestore e rejeita corrupção ou projeto incorreto",async()=>{
 const data={time:new Timestamp(123,456),point:new GeoPoint(-10,20),bytes:Buffer.from("iparty"),nested:[null,{type:"timestamp",value:1}],nan:NaN};
 assert.deepEqual(decodeValue(encodeValue(data),{}),data);
 const dir=await mkdtemp(join(tmpdir(),"iparty-backup-"));
 try{
   await writeBackup(dir,"demo-iparty-rules",{companies:[{id:"a",data}]});
   assert.equal((await readBackup(dir,"demo-iparty-rules",{})).collections.companies[0].data.time.nanoseconds,456);
   await assert.rejects(readBackup(dir,"different"));
   await appendFile(join(dir,"backup.json")," ");
   await assert.rejects(readBackup(dir,"demo-iparty-rules"));
 }finally{await rm(dir,{recursive:true,force:true});}
});
