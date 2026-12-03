
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { iLeaveReqModel, LeaveReq, initialState } from '../models/leavereq';
import { GlobalService } from '../../core/services/global.service';

@Injectable()
export class LeaveReqService {

  private screen_id = '';
  private screen_type = '';
  public state: iLeaveReqModel = { ...initialState };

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
      this.state.fromdate = this.gs.globalVariables.year_start_date;
      this.state.todate = this.gs.defaultValues.today;
      this.state.mail_date = this.state.todate;

      this.gs.appStates[this.screen_id] = this.state;
    }
  }

  List(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/LeaveReq/List', SearchData, this.gs.headerparam2('authorized'));
  }

  GetRecord(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/LeaveReq/GetRecord', SearchData, this.gs.headerparam2('authorized'));
  }

  Save(Record: LeaveReq) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/LeaveReq/Save', Record, this.gs.headerparam2('authorized'));
  }

  LoadDefault(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/LeaveReq/LoadDefault', SearchData, this.gs.headerparam2('authorized'));
  }

  GetLeaveStatus(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/LeaveReq/GetLeaveStatus', SearchData, this.gs.headerparam2('authorized'));
  }

  MailLeaveRequest(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/LeaveReq/MailLeaveRequest', SearchData, this.gs.headerparam2('authorized'));
  }
}

