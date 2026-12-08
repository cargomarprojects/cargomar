
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';


import { Esanchit, iEsanchitModel, initialState } from '../models/esanchit';
import { GlobalService } from '../../core/services/global.service';

@Injectable()
export class EsanchitService {

  private screen_id = '';
  private screen_type = '';
  public state: iEsanchitModel = { ...initialState };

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
      this.state.upload_date = this.gs.defaultValues.today;

      this.gs.appStates[this.screen_id] = this.state;
    }
  }

  List(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Esanchit/List', SearchData, this.gs.headerparam2('authorized'));
  }
  GetRecord(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Esanchit/GetRecord', SearchData, this.gs.headerparam2('authorized'));
  }

  

  GetBeneficiary(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Esanchit/GetBeneficiary', SearchData, this.gs.headerparam2('authorized'));
  }


  Save(Record: Esanchit) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Esanchit/Save', Record, this.gs.headerparam2('authorized'));
  }

  LoadDefault(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Esanchit/LoadDefault', SearchData, this.gs.headerparam2('authorized'));
  }

  Upload(Record: Esanchit) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Esanchit/Upload', Record, this.gs.headerparam2('authorized'));
  }
}

