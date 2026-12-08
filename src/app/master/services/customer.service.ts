
import { Injectable } from '@angular/core';

import { HttpClient } from '@angular/common/http';

import { Customerm, iCustomermModel, initialState } from '../models/customer';
import { GlobalService } from '../../core/services/global.service';

@Injectable()
export class CustomerService {
    private screen_id = '';
    private screen_type = '';
    public state: iCustomermModel = { ...initialState };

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
        this.state.search_datetype = 'CREATED-DT';
        this.state.emailPerRow = 50;

        this.gs.appStates[this.screen_id] = this.state;
      }
    }

    List(SearchData : any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Customer/List', SearchData, this.gs.headerparam2('authorized'));
    }

    GetRecord(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Customer/GetRecord', SearchData, this.gs.headerparam2('authorized'));
    }

    Save(Record: Customerm) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Customer/Save', Record, this.gs.headerparam2('authorized'));
    }

    LoadDefault(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Customer/LoadDefault', SearchData, this.gs.headerparam2('authorized'));
    }

    UnlinkAccounts(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Customer/UnlinkAccounts', SearchData, this.gs.headerparam2('authorized'));
    }

    GetCreditLimit(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Operations/Job/GetCreditLimit', SearchData, this.gs.headerparam2('authorized'));
    }
  
    UnlockCustomer(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Customer/UnlockCustomer', SearchData, this.gs.headerparam2('authorized'));
    }
    
    MailApproval(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Customer/MailApproval', SearchData, this.gs.headerparam2('authorized'));
    }
    
    EmailList(SearchData : any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Customer/EmailList', SearchData, this.gs.headerparam2('authorized'));
    }
}

