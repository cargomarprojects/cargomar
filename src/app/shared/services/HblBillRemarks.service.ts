import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GlobalService } from '../../core/services/global.service';
import { SearchTable } from '../models/searchtable';

@Injectable()
export class HblBillRemarksService {
  constructor(
    private http2: HttpClient,
    private gs: GlobalService
  ) { }

  GetRemarks(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Report1/HblBillRemarks/GetRemarks', SearchData, this.gs.headerparam2('authorized'));
  }

  SaveRemarks(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Report1/HblBillRemarks/SaveRemarks', SearchData, this.gs.headerparam2('authorized'));
  }
   
}
