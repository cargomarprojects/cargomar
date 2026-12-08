
import { Injectable } from '@angular/core';

import { HttpClient } from '@angular/common/http';

import { Drawback, iDrawbackModel, initialState } from '../models/drawback';
import { GlobalService } from '../../core/services/global.service';

@Injectable()
export class DrawbackService {

    private screen_id = '';
    private screen_type = '';
    public state: iDrawbackModel = { ...initialState };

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

    List(SearchData : any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Drawback/List', SearchData, this.gs.headerparam2('authorized'));
    }

    GetRecord(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Drawback/GetRecord', SearchData, this.gs.headerparam2('authorized'));
    }

    Save(Record: Drawback) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Drawback/Save', Record, this.gs.headerparam2('authorized'));
    }

    LoadDefault(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Drawback/LoadDefault', SearchData, this.gs.headerparam2('authorized'));
    }

    ProcessDrawbackRates(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Drawback/ProcessDrawbackRates', SearchData, this.gs.headerparam2('authorized'));
    }

    VerifiedRecord(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Drawback/VerifiedRecord', SearchData, this.gs.headerparam2('authorized'));
    }
}

