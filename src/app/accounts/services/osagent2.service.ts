import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GlobalService } from '../../core/services/global.service';
import { iOsAgent2Model, initialState } from '../models/osagent';

@Injectable()
export class OsAgent2Service {

    private screen_id = '';
    private screen_type = '';
    public state: iOsAgent2Model = { ...initialState };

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
        this.state.category_type =  'SUMMARY';
        this.state.curr_amt_above = 4999;

        this.gs.appStates[this.screen_id] = this.state;
      }
    }

    OsAgent2(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Accounts/Report/OsAgent2', SearchData, this.gs.headerparam2('authorized'));
    }
}

