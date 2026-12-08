
import { Injectable } from '@angular/core';

import { HttpClient } from '@angular/common/http';

import { iMailListModel, MailList, initialState } from '../models/maillist';
import { GlobalService } from '../../core/services/global.service';

@Injectable()
export class MailListService {

    private screen_id = '';
    private screen_type = '';
    public state: iMailListModel = { ...initialState };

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
        this.state.searchtype = 'SHIPMENT-TRACKING';
        this.state.searchstring = '';

        this.gs.appStates[this.screen_id] = this.state;
      }
    }

    List(SearchData : any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/MailList/List', SearchData, this.gs.headerparam2('authorized'));
    }

    GetRecord(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/MailList/GetRecord', SearchData, this.gs.headerparam2('authorized'));
    }

    Save(Record: MailList) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/MailList/Save', Record, this.gs.headerparam2('authorized'));
    }

    LoadDefault(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/MailList/LoadDefault', SearchData, this.gs.headerparam2('authorized'));
    }


}

