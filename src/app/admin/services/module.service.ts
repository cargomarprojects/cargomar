
import { Injectable } from '@angular/core';

import { HttpClient } from '@angular/common/http';

import { iModulemModel, Modulem, initialState } from '../models/modulem';
import { GlobalService } from '../../core/services/global.service';

@Injectable()
export class ModuleService {

    private screen_id = '';
    private screen_type = '';
    public state: iModulemModel = { ...initialState };
  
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

    List(SearchData : any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Admin/Module/List', SearchData, this.gs.headerparam2('authorized'));
    }

    GetRecord(SearchData: any) {
        
      return this.http2.post<any>(this.gs.baseUrl + '/api/Admin/Module/GetRecord', SearchData, this.gs.headerparam2('authorized'));
    }

    Save(Record: Modulem) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Admin/Module/Save', Record, this.gs.headerparam2('authorized'));
    }

    newyear(SearchData :any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Admin/Module/NewYear', SearchData, this.gs.headerparam2('authorized'));
    }


    TransferBalance(SearchData :any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Admin/Module/TransferBalance', SearchData, this.gs.headerparam2('authorized'));
    }



}

