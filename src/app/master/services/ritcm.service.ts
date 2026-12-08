
import { Injectable } from '@angular/core';

import { HttpClient } from '@angular/common/http';

import { iRitcmModel, Ritcm, initialState } from '../models/ritcm';
import { GlobalService } from '../../core/services/global.service';

@Injectable()
export class RitcmService {

    private screen_id = '';
    private screen_type = '';
    public state: iRitcmModel = { ...initialState };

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
        this.state.report_format = 'DEFAULT';

        this.gs.appStates[this.screen_id] = this.state;
      }
    }

    List(SearchData : any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Ritcm/List', SearchData, this.gs.headerparam2('authorized'));
    }

    GetRecord(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Ritcm/GetRecord', SearchData, this.gs.headerparam2('authorized'));
    }

    Save(Record: Ritcm) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Ritcm/Save', Record, this.gs.headerparam2('authorized'));
    }

    LoadDefault(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Ritcm/LoadDefault', SearchData, this.gs.headerparam2('authorized'));
    }
    
    ProcessData(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Ritcm/ProcessData', SearchData, this.gs.headerparam2('authorized'));
    }
    VerifiedRecord(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Ritcm/VerifiedRecord', SearchData, this.gs.headerparam2('authorized'));
    }
}

