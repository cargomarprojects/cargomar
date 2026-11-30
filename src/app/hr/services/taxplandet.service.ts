
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TaxPlan } from '../models/taxplan';
import { TaxPland } from '../models/taxpland';
import { iTaxPlanmModel, TaxPlanm, initialState } from '../models/taxplanm';
import { GlobalService } from '../../core/services/global.service';

@Injectable()
export class TaxplanDetService {

  private screen_id = '';
  private screen_type = '';
  public state: iTaxPlanmModel = { ...initialState };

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
      this.state.searchstring = '';

      this.gs.appStates[this.screen_id] = this.state;
    }
  }

  List(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/TaxplanDet/List', SearchData, this.gs.headerparam2('authorized'));
  }

  GetRecord(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/TaxplanDet/GetRecord', SearchData, this.gs.headerparam2('authorized'));
  }

  Save(Record: TaxPlanm) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/TaxplanDet/Save', Record, this.gs.headerparam2('authorized'));
  }

  LoadDefault(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/TaxplanDet/LoadDefault', SearchData, this.gs.headerparam2('authorized'));
  }

}

