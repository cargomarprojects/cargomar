
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { iSalaryHeadModel, SalaryHead, initialState } from '../models/salaryhead';
import { GlobalService } from '../../core/services/global.service';

@Injectable()
export class SalaryHeadService {

  private screen_id = '';
  private screen_type = '';
  public state: iSalaryHeadModel = { ...initialState };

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

      this.gs.appStates[this.screen_id] = this.state;
    }
  }

  List(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Salaryhead/List', SearchData, this.gs.headerparam2('authorized'));
  }

  GetRecord(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Salaryhead/GetRecord', SearchData, this.gs.headerparam2('authorized'));
  }

  Save(Record: SalaryHead) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Salaryhead/Save', Record, this.gs.headerparam2('authorized'));
  }

  LoadDefault(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Salaryhead/LoadDefault', SearchData, this.gs.headerparam2('authorized'));
  }

}

