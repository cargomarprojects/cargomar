import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GlobalService } from '../../core/services/global.service';
import { iUsrRightsModel, initialState } from '../models/usrrights';

@Injectable()
export class UsrRightsService {

  private screen_id = '';
  private screen_type = '';
  public state: iUsrRightsModel = { ...initialState };
 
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
      
      this.gs.appStates[this.screen_id] = this.state;
    }
  }

  UserRightsList(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Report1/ReportList/UserRightsList', SearchData, this.gs.headerparam2('authorized'));
  }

}

