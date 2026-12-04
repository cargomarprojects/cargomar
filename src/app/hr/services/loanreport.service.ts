import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GlobalService } from '../../core/services/global.service';
import { iLoanReportModel, initialStateLoanRep } from '../models/deductm';

@Injectable()
export class LoanReportService {

  private screen_id = '';
  private screen_type = '';
  public state: iLoanReportModel = { ...initialStateLoanRep };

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
      this.state = { ...initialStateLoanRep };
      this.state.Initialized = false;
      this.state.search_branch_code = this.gs.globalVariables.branch_code;

      this.gs.appStates[this.screen_id] = this.state;
    }
  }

  List(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/LoanReport/List', SearchData, this.gs.headerparam2('authorized'));
  }

  LoadDefault(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/LoanReport/LoadDefault', SearchData, this.gs.headerparam2('authorized'));
  }

}

