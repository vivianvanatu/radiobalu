import type {Express} from 'express';
import {station,stationConfig} from '../../../../libs/contracts/src/station.js';
export function mountStation(app:Express){
 app.get('/api/v1/station',(_req,res)=>res.json({data:{...station,name:stationConfig.name,description:stationConfig.description,timeZone:stationConfig.timeZone,logo:stationConfig.branding.logo}}));
}
