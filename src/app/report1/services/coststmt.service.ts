
import { Injectable } from '@angular/core';

import { HttpClient } from '@angular/common/http';
import { GlobalService } from '../../core/services/global.service';
import { Mappingm } from '../models/mapping';
import { iCoststmtModel, initialState } from '../models/coststmt';

@Injectable()
export class CoststmtService {

  private screen_id = '';
  private screen_type = '';
  public state: iCoststmtModel = { ...initialState };
 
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
      this.state.from_date = this.gs.globalVariables.year_start_date;
      this.state.to_date = this.gs.globalVariables.year_end_date;

      this.gs.appStates[this.screen_id] = this.state;
    }
  }

  CostStmtList(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Report1/ReportList/CostStmtList', SearchData, this.gs.headerparam2('authorized'));
  }

}

