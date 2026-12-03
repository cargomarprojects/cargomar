import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Bonusm, iBonusmModel, initialState } from '../models/bonusm';
import { GlobalService } from '../../core/services/global.service';

@Injectable()
export class BonusService {

  private screen_id = '';
  private screen_type = '';
  public state: iBonusmModel = { ...initialState };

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
      this.state.displaydata = this.state.branch_code;

      this.gs.appStates[this.screen_id] = this.state;
    }
  }

  List(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Bonus/List', SearchData, this.gs.headerparam2('authorized'));
  }

  GetRecord(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Bonus/GetRecord', SearchData, this.gs.headerparam2('authorized'));
  }

  Save(Record: Bonusm) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Bonus/Save', Record, this.gs.headerparam2('authorized'));
  }

  Generate(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Bonus/Generate', SearchData, this.gs.headerparam2('authorized'));
  }
  
  LoadDefault(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Bonus/LoadDefault', SearchData, this.gs.headerparam2('authorized'));
  }

  DeleteRecord(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Bonus/DeleteRecord', SearchData, this.gs.headerparam2('authorized'));
  }
  PostBonusJV(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Costing/Posting/SaveBonusJV', SearchData, this.gs.headerparam2('authorized'));
  }
  

}

