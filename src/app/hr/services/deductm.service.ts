import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Deductm, iDeductmModel, initialState } from '../models/deductm';
import { GlobalService } from '../../core/services/global.service';

@Injectable()
export class DeductmService {

  private screen_id = '';
  private screen_type = '';
  public state: iDeductmModel = { ...initialState };

  constructor(
    private http2: HttpClient,
    private gs: GlobalService) {
  }

  public init(_screen_id: string, _screen_type: string) {
    this.screen_id = _screen_id;
    this.screen_type = _screen_type;
    this.loadState();
  }

  private loadState() {
    if (this.gs.appStates[this.screen_id])
      this.state = this.gs.appStates[this.screen_id];
    else {
      this.state = { ...initialState };
      this.state.Initialized = false;
      this.state.searchstring = '';
      this.state.bpending = false;
      this.state.bmonthlydeduction = false;

      this.gs.appStates[this.screen_id] = this.state;
    }
  }

  List(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Deduction/List', SearchData, this.gs.headerparam2('authorized'));
  }

  GetRecord(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Deduction/GetRecord', SearchData, this.gs.headerparam2('authorized'));
  }

  Save(Record: Deductm) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Deduction/Save', Record, this.gs.headerparam2('authorized'));
  }

  LoadDefault(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Deduction/LoadDefault', SearchData, this.gs.headerparam2('authorized'));
  }
   
  DeleteRecord(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Deduction/DeleteRecord', SearchData, this.gs.headerparam2('authorized'));
  }
  
  SaveRepayment(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Deduction/SaveRepayment', SearchData, this.gs.headerparam2('authorized'));
  }

}

