import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { LedgerReport } from '../models/ledgerreport';
import { GlobalService } from '../../core/services/global.service';
import { iTBMonReportModel, initialState } from '../models/tbmonreport';

@Injectable()
export class TbMonService {

    private screen_id = '';
    private screen_type = '';
    public state: iTBMonReportModel = { ...initialState };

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
        this.state.branch_code = this.gs.globalVariables.branch_code;
        this.state.branch_name = this.gs.globalVariables.branch_name;

        this.gs.appStates[this.screen_id] = this.state;
      }
    }

    TbMonReport(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Accounts/Report/TbMonReport', SearchData, this.gs.headerparam2('authorized'));
    }

}

