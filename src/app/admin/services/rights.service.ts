import { Injectable } from '@angular/core';

import { HttpClient } from '@angular/common/http';

import { iUserRightsModel, UserRights, UserRights_VM, initialState } from '../models/userrights';

import { GlobalService } from '../../core/services/global.service';

@Injectable()
export class RightsService {
    /// constructor(private http2: HttpClient, private gs: GlobalService) { }
    private screen_id = '';
    private screen_type = '';
    public state: iUserRightsModel = { ...initialState };
  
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
  
        this.gs.appStates[this.screen_id] = this.state;
      }
    }

    List(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Admin/UserRight/List', SearchData, this.gs.headerparam2('authorized'));
    }

    RightsList(SearchData: any) {

      return this.http2.post<any>(this.gs.baseUrl + '/api/Admin/UserRight/RightsList', SearchData, this.gs.headerparam2('authorized'));
    }

    Save(Record: UserRights_VM ) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Admin/UserRight/Save', Record, this.gs.headerparam2('authorized'));
    }

    CopyRights(Record: UserRights_VM ) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Admin/UserRight/CopyRights', Record, this.gs.headerparam2('authorized'));
    }

    RemoveRights(SearchData: any) {

      return this.http2.post<any>(this.gs.baseUrl + '/api/Admin/UserRight/RemoveRights', SearchData, this.gs.headerparam2('authorized'));
    }
}

