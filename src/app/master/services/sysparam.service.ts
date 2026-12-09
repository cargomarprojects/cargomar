
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Paramvalues_vm, initialStateSysParam, iParamvalues_vmModel} from '../models/param';
import { GlobalService } from '../../core/services/global.service';

@Injectable()
export class SysParamService {

    private screen_id = '';
    private screen_type = '';
    public state: iParamvalues_vmModel = { ...initialStateSysParam };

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
        this.state = { ...initialStateSysParam };
        this.state.Initialized = false;

        this.gs.appStates[this.screen_id] = this.state;
      }
    }

    List(SearchData : any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/SysParam/List', SearchData, this.gs.headerparam2('authorized'));
    }

    GetRecord(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/SysParam/GetRecord', SearchData, this.gs.headerparam2('authorized'));
    }

    Save(Record: Paramvalues_vm) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/SysParam/Save', Record, this.gs.headerparam2('authorized'));
    }


}

