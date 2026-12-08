
import { Injectable } from '@angular/core';


import { HttpClient } from '@angular/common/http';


import { initialState, iUserModel, User } from '../models/user';
import { GlobalService } from '../../core/services/global.service';

@Injectable()
export class UserService {
    private screen_id = '';
    private screen_type = '';
    public state: iUserModel = { ...initialState };
  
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
        this.state.lockstatus = 'N';
  
        this.gs.appStates[this.screen_id] = this.state;
      }
    }

    List(SearchData : any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Admin/User/List', SearchData, this.gs.headerparam2('authorized'));

    }

    LoadDefault(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Admin/User/LoadDefault', SearchData, this.gs.headerparam2('authorized'));
    }
    

    GetRecord(SearchData : any) {
        
      return this.http2.post<any>(this.gs.baseUrl + '/api/Admin/User/GetRecord', SearchData, this.gs.headerparam2('authorized'));
    }

    Save(Record: User) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Admin/User/Save', Record, this.gs.headerparam2('authorized'));
    }

    LockAll(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Admin/User/LockAll', SearchData, this.gs.headerparam2('authorized'));
    }

}

