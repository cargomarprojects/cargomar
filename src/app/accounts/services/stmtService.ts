
import { Injectable } from '@angular/core';

import { HttpClient } from '@angular/common/http';

import { initialState, iStmtmModel, Stmtm } from '../models/stmtm';
import { Stmtd } from '../models/stmtm';
import { GlobalService } from '../../core/services/global.service';

@Injectable()
export class StmtService {

  private screen_id = '';
  private screen_type = '';
  public state: iStmtmModel = { ...initialState };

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
      this.state.from_date =  this.gs.globalData.cost_air_fromdate;
      this.state.to_date = this.gs.globalData.cost_air_todate;

      this.gs.appStates[this.screen_id] = this.state;
    }
  }

  List(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Accounts/Stmt/List', SearchData, this.gs.headerparam2('authorized'));
  }



  GetPendingList(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Accounts/Stmt/GetPendingList', SearchData, this.gs.headerparam2('authorized'));
  }


  GetRecord(SearchData: any) {

    return this.http2.post<any>(this.gs.baseUrl + '/api/Accounts/Stmt/GetRecord', SearchData, this.gs.headerparam2('authorized'));
  }

  Save(Record: Stmtm) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Accounts/Stmt/Save', Record, this.gs.headerparam2('authorized'));
  }

  LoadDefault(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Accounts/Stmt/LoadDefault', SearchData, this.gs.headerparam2('authorized'));
  }

  PrintList(SearchData: any) {
  return this.http2.post<any>(this.gs.baseUrl + '/api/Accounts/Stmt/PrintList', SearchData, this.gs.headerparam2('authorized'));
  }

}

