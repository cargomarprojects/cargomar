
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { iLeaveDetModel, Leavem, initialStateDet } from '../models/leavem';
import { GlobalService } from '../../core/services/global.service';

@Injectable()
export class LeaveDetService {

  private screen_id = '';
  private screen_type = '';
  public state: iLeaveDetModel = { ...initialStateDet };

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
      this.state = { ...initialStateDet };
      this.state.Initialized = false;
      if (this.gs.defaultValues.today.trim() != "") {
        var tempdt = this.gs.defaultValues.today.split('-');
        this.state.levyear = +tempdt[0];
        this.state.levmonth = +tempdt[1];
      }
      this.state.searchstring = '';

      this.gs.appStates[this.screen_id] = this.state;
    }
  }

  List(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/LeaveDet/List', SearchData, this.gs.headerparam2('authorized'));
  }

  GetRecord(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/LeaveDet/GetRecord', SearchData, this.gs.headerparam2('authorized'));
  }

  Save(Record: Leavem) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/LeaveDet/Save', Record, this.gs.headerparam2('authorized'));
  }

  LoadDefault(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/LeaveDet/LoadDefault', SearchData, this.gs.headerparam2('authorized'));
  }

  IsJoinRelieve(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/LeaveDet/IsJoinRelieve', SearchData, this.gs.headerparam2('authorized'));
  }
}

