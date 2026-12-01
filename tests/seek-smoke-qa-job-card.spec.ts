import { expect, test } from '@playwright/test';
import { SeekSearchPage } from '../src/pages/seek-search-page';
import { SeekSearchResultsPage } from '../src/pages/seek-search-results-page';
import { expectSearchUrl } from '../src/expects/expect-search-url';
import { expectJobsCountMessage } from '../src/expects/expect-jobs-count';
import {
    JOB_CATEGORY,
    JOB_ICT_SUBCATEGORY,
    JOB_TYPE,
    SALARY_HOURLY,
    SALARY_PERIOD,
    SearchParams,
} from '../src/types/seek-search';
import { SeekJobPage } from '../src/pages/seek-job-page';
import { QA_JOB_KEYWORD, QA_JOB_KEYWORD_WEIGHTS } from '../src/data/keyword-qa';

test('SEEK smoke test: QA job search and job details', async ({ page }) => {
    test.setTimeout(30000);

    const search: SearchParams = {
        keywords: ['qa'],
        location: 'All New Zealand',
        type: JOB_TYPE.FULL_TIME,
        salary: {
            period: SALARY_PERIOD.HOURLY,
            from: SALARY_HOURLY.NZD_50,
        },
        classification: {
            category: JOB_CATEGORY.ICT,
            subcategory: JOB_ICT_SUBCATEGORY.TESTING_AND_QUALITY_ASSURANCE,
        },
    };

    const seekSearch = new SeekSearchPage(page);
    const seekResults = new SeekSearchResultsPage(page);
    const seekJob = new SeekJobPage<QA_JOB_KEYWORD>({
        page,
        keywordProfile: {
            keywords: QA_JOB_KEYWORD,
            weights: QA_JOB_KEYWORD_WEIGHTS,
        },
    });

    await seekSearch.search(search);
    await page.waitForTimeout(3000);

    await expectSearchUrl({ page, search });

    const searchPageState = await seekSearch.getSearchState({
        printLogs: true,
    });

    expectJobsCountMessage(searchPageState);

    const firstPageJobCardCount = await seekResults.getJobCardCount();

    expect(firstPageJobCardCount).toBeGreaterThan(0);

    console.log(`firstPageJobCardCount: ${firstPageJobCardCount}`);

    await seekResults.clickJobCard(0);

    const job = await seekJob.updateJobPage();

    expect(job.title).toBeTruthy();

    SeekJobPage.printJobPage(job);
});
