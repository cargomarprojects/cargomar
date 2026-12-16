import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GlobalService } from '../../core/services/global.service';
import { iCostPendingModel, initialState } from '../models/costpending';

@Injectable()
export class CostPendingService {

  private screen_id = '';
  private screen_type = '';
  public state: iCostPendingModel = { ...initialState };
 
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
      
      this.state.branch_code = this.gs.globalVariables.branch_code;
      this.state.category = "MBL-SE";
      this.state.sort_colname = "mbl.rec_created_date";
      this.state.from_date = this.gs.defaultValues.monthbegindate;
      this.state.to_date = this.gs.defaultValues.today;
      /// this.state.all = this.bCompany;
      if (this.gs.globalVariables.branch_code == 'COKAF' || this.gs.globalVariables.branch_code == 'DELAF' || this.gs.globalVariables.branch_code == 'BLRAF'
        || this.gs.globalVariables.branch_code == 'CHNAF' || this.gs.globalVariables.branch_code == 'MBYAF')
        this.state.category = "MBL-AE";
      this.state.bpending = true;

      this.gs.appStates[this.screen_id] = this.state;
    }
  }

  PendingList(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Report1/ReportList/PendingList', SearchData, this.gs.headerparam2('authorized'));
  }
}

