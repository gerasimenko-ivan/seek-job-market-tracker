import { test, expect } from '@playwright/test';
import {
    JOB_CATEGORY,
    JOB_ICT_SUBCATEGORY,
    JOB_TYPE,
    SALARY_HOURLY,
    type SalaryParams,
    type SearchParamsWithoutSalary,
    type SearchParamsWithSalary,
} from '../src/types/seek-search';
import { attachFailureDiagnostics } from '../src/utils/attach-failure-diagnostics';
import { collectJobCountsBySalary } from '../src/job-market-tests/collect-job-counts-by-salary';
import { hourly } from '../src/helpers/salary-helper';

const commonSearchParams: Omit<
    SearchParamsWithoutSalary,
    'keywords' | 'location'
> = {
    type: JOB_TYPE.FULL_TIME,
    classification: {
        category: JOB_CATEGORY.ICT,
        subcategory: JOB_ICT_SUBCATEGORY.TESTING_AND_QUALITY_ASSURANCE,
    },
};

const searchParamsWithoutSalary = {
    keywords: ['QA'],
    location: 'All New Zealand',
    ...commonSearchParams,
};

const salaryParams: SalaryParams[] = [
    hourly(SALARY_HOURLY.NZD_35),
    hourly(SALARY_HOURLY.NZD_40),
];

test.afterEach(async ({ page }, testInfo) => {
    await attachFailureDiagnostics({ page, testInfo });
});

test(`SEEK smoke test: ${searchParamsWithoutSalary.keywords.join(' ')} - ${searchParamsWithoutSalary.location}`, async ({
    page,
}) => {
    test.setTimeout(30000);

    const searches: SearchParamsWithSalary[] = salaryParams.map((salary) => ({
        ...searchParamsWithoutSalary,
        salary,
    }));

    const jobCountsBySalary = await collectJobCountsBySalary({
        page,
        searches,
    });

    expect(jobCountsBySalary.size).toBe(2);

    for (const count of jobCountsBySalary.values()) {
        expect(count).toBeGreaterThanOrEqual(0);
    }

    console.log(jobCountsBySalary);
});
