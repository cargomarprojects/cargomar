
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GlobalService } from '../../core/services/global.service';
import { EdiJob, EdiJobInvoicem, EdiJobPacking,EdiJobItem } from '../models/edijob';

@Injectable()
export class EdijobEditService {

  constructor(
    private http2: HttpClient,
    private gs: GlobalService) {
  }

  GetRecord(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Operations/EdiJobEdit/GetRecord', SearchData, this.gs.headerparam2('authorized'));
  }

  Save(Record: EdiJob) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Operations/EdiJobEdit/Save', Record, this.gs.headerparam2('authorized'));
  }

  UpdatePackingRecord(Record: EdiJobPacking) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Operations/EdiJobEdit/UpdatePackingRecord', Record, this.gs.headerparam2('authorized'));
  }

  UpdateInvoiceRecord(Record: EdiJobInvoicem) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Operations/EdiJobEdit/UpdateInvoiceRecord', Record, this.gs.headerparam2('authorized'));
  }

  UpdateItemRecord(Record: EdiJobItem) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Operations/EdiJobEdit/UpdateItemRecord', Record, this.gs.headerparam2('authorized'));
  }

  UpdateAllItemRecord(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Operations/EdiJobEdit/UpdateAllItemRecord', SearchData, this.gs.headerparam2('authorized'));
  }

  FindMissingData(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Operations/EdiJob/FindMissingData', SearchData, this.gs.headerparam2('authorized'));
  }

  GetItemList(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Operations/EdiJobEdit/GetItemList', SearchData, this.gs.headerparam2('authorized'));
  }
}

