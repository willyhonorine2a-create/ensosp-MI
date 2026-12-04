import test from 'node:test';
import assert from 'node:assert/strict';
import {publicAccessUrl} from '../src/public-access.js';
test('QR public : entrée commune par défaut et filtres compatibles avec chaque route',()=>{
 const baseUrl='https://ensosp-mi.vercel.app';
 assert.equal(publicAccessUrl({baseUrl}),'https://ensosp-mi.vercel.app/inventaire/');
 const inventory=new URL(publicAccessUrl({baseUrl,center:'MUTUALISÉ',vehicle:'fpt-18'}));
 assert.equal(inventory.search,'');
 assert.equal(new URLSearchParams(inventory.hash.slice(1)).get('centre'),'MUTUALISÉ');
 assert.equal(new URLSearchParams(inventory.hash.slice(1)).get('engin'),'fpt-18');
 const report=new URL(publicAccessUrl({baseUrl,destination:'report',center:'ALPHA',vehicle:'fpt-18'}));
 assert.equal(report.pathname,'/signalement/');assert.equal(report.hash,'');assert.equal(report.searchParams.get('engin'),'fpt-18');
 for(const invalid of ['http://example.fr','https://login:password@example.fr','https://example.fr/other','https://example.fr/?secret=a','https://example.fr/#x'])assert.throws(()=>publicAccessUrl({baseUrl:invalid}));
});
