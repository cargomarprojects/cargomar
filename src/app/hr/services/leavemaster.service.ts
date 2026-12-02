
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { iLeavemModel, Leavem, initialState } from '../models/leavem';
import { GlobalService } from '../../core/services/global.service';

@Injectable()
export class LeaveMasterService {

  private screen_id = '';
  private screen_type = '';
  public state: iLeavemModel = { ...initialState };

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
      this.state.levyear = +this.gs.globalVariables.year_code;

      this.gs.appStates[this.screen_id] = this.state;
    }
  }

  List(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/LeaveMaster/List', SearchData, this.gs.headerparam2('authorized'));
  }

  GetRecord(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/LeaveMaster/GetRecord', SearchData, this.gs.headerparam2('authorized'));
  }

  Save(Record: Leavem) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/LeaveMaster/Save', Record, this.gs.headerparam2('authorized'));
  }

  LoadDefault(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/LeaveMaster/LoadDefault', SearchData, this.gs.headerparam2('authorized'));
  }

  Generate(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/LeaveMaster/Generate', SearchData, this.gs.headerparam2('authorized'));
  }

  DeleteRecord(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/LeaveMaster/DeleteRecord', SearchData, this.gs.headerparam2('authorized'));
  }

}

