import test from 'node:test';
import assert from 'node:assert/strict';
import { contactSchema } from '../src/lib/validation/contact.ts';
const valid={name:'Test Researcher',email:'researcher@example.org',organisation:'Example',category:'Research Collaboration',subject:'Research methods enquiry',message:'An institutional enquiry about research methodology.',website:''};
test('accepts a valid institutional enquiry and trims names',()=>{const result=contactSchema.parse({...valid,name:'  Test Researcher  '});assert.equal(result.name,'Test Researcher')});
test('rejects spam honeypot and invalid category',()=>{assert.equal(contactSchema.safeParse({...valid,website:'spam'}).success,false);assert.equal(contactSchema.safeParse({...valid,category:'invalid'}).success,false)});
test('rejects malformed email, short message and excessive payload',()=>{for(const change of [{email:'invalid'},{message:'short'},{message:'x'.repeat(5001)},{subject:'x'.repeat(201)}])assert.equal(contactSchema.safeParse({...valid,...change}).success,false)});
