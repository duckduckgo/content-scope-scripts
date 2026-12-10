import fc from 'fast-check';
import { JSDOM } from 'jsdom';
import { isSameAge } from '../src/features/broker-protection/comparisons/is-same-age.js';
import { getNicknames, getFullNames, isSameName, getNames } from '../src/features/broker-protection/comparisons/is-same-name.js';
import { stringToList } from '../src/features/broker-protection/actions/extract.js';
import { extractName } from '../src/features/broker-protection/extractors/name.js';
import { addressMatch } from '../src/features/broker-protection/comparisons/address.js';
import { replaceTemplatedUrl } from '../src/features/broker-protection/actions/build-url.js';
import { resolveUrlFromDataSource } from '../src/features/broker-protection/actions/resolve-url-from-data-source.js';
import { ErrorResponse, SuccessResponse } from '../src/features/broker-protection/types.js';
import { processTemplateStringWithUserData } from '../src/features/broker-protection/actions/build-url-transforms.js';
import { names } from '../src/features/broker-protection/comparisons/constants.js';
import { generateRandomInt, hashObject, sortAddressesByStateAndCity } from '../src/features/broker-protection/utils/utils.js';
import {
    generatePhoneNumber,
    generateZipCode,
    generateStreetAddress,
    generateDateOfBirth,
    formatDateOfBirth,
} from '../src/features/broker-protection/actions/generators.js';
import { ProfileHashTransformer } from '../src/features/broker-protection/extractors/profile-url.js';
import { getComparisonFunction } from '../src/features/broker-protection/actions/click.js';
import { fillForm, selectAddress } from '../src/features/broker-protection/actions/fill-form.js';
import { isElementType } from '../src/features/broker-protection/captcha-services/utils/element.js';

/**
 * @typedef {import('../src/features/broker-protection/types.js').PirAction} PirAction
 */

describe('Actions', () => {
    describe('extract', () => {
        describe('isSameAge', () => {
            it('evaluate as the same as if the age is within 2 years', () => {
                expect(isSameAge(40, 41)).toBe(true);
            });

            it('evaluate as the same as if the age is within 2 years and given as a string', () => {
                expect(isSameAge(40, '41')).toBe(true);
            });

            it('does not evaluate as the same as if the age is not within 2 years', () => {
                expect(isSameAge(40, 44)).toBe(false);
            });

            it('does not evaluate as the same age if one is not a number', () => {
                expect(isSameAge(40, 'John Smith')).toBe(false);
            });
        });

        describe('getNames', () => {
            it('should return an empty set if the name is an empty string', () => {
                expect(Array.from(getNames(' '))).toEqual([]);
                expect(Array.from(getNames(''))).toEqual([]);
            });

            it('should return just name if there are no nicknames or full names', () => {
                expect(Array.from(getNames('J-Breeze')));
            });

            it('should return the name along with nicknames and full names if present', () => {
                expect(Array.from(getNames('Greg')).sort()).toEqual(['greg', 'gregory']);
                expect(Array.from(getNames('Gregory')).sort()).toEqual(['greg', 'gregory']);
            });
        });

        describe('getNicknames', () => {
            it('should return nicknames for a name in our nickname list', () => {
                expect(Array.from(getNicknames('Jon', names.nicknames))).toEqual(['john', 'johnny', 'jonny', 'jonnie']);
            });

            it('should return an empty set if the name has no nicknames', () => {
                expect(Array.from(getNicknames('J-Breeze', names.nicknames))).toEqual([]);
            });
        });

        describe('getFullNames', () => {
            it('should return a full name given a nickname in our list', () => {
                expect(Array.from(getFullNames('Greg', names.nicknames))).toEqual(['gregory']);
            });

            it('should return as many full names as are applicable for the nickname', () => {
                expect(Array.from(getFullNames('Kate', names.nicknames))).toEqual([
                    'katelin',
                    'katelyn',
                    'katherine',
                    'kathryn',
                    'katia',
                    'katy',
                ]);
            });

            it('should return an empty set if the nickname has no full names', () => {
                expect(Array.from(getFullNames('J-Breeze, names.nicknames', names.nicknames))).toEqual([]);
            });
        });

        describe('extractName', () => {
            it('should convert newlines to spaces in names', () => {
                const nameFrom = (/** @type {string} */ text) => extractName(() => [{ innerText: text }], {}, {});
                expect(nameFrom('John\nSmith')).toEqual('John Smith');
                expect(nameFrom('John\nT\nSmith')).toEqual('John T Smith');
            });
        });

        describe('isSameName', () => {
            const userName = {
                firstName: 'Jon',
                middleName: 'Andrew',
                lastName: 'Smith',
                suffix: null,
            };

            it('should match if exact match', () => {
                expect(isSameName('Jon Smith', userName.firstName, userName.middleName, userName.lastName)).toBe(true);
            });

            it('should match if nickname is given', () => {
                expect(isSameName('Jonathan Smith', userName.firstName, userName.middleName, userName.lastName)).toBe(true);
            });

            it('should match middle name', () => {
                expect(isSameName('Jon Andrew Smith', userName.firstName, userName.middleName, userName.lastName)).toBe(true);
            });

            it('should match if middle name is missing from user data but included in scraped data', () => {
                expect(isSameName('Jon A Smith', userName.firstName, null, userName.lastName)).toBe(true);
                expect(isSameName('Jon Andrew Smith', userName.firstName, null, userName.lastName)).toBe(true);
            });
            it('property testing isSameName -> boolean', () => {
                fc.assert(
                    fc.property(
                        fc.string(),
                        fc.string(),
                        fc.option(fc.string()),
                        fc.string(),
                        fc.option(fc.string()),
                        (fullNameExtracted, userFirstName, userMiddleName, userLastName, userSuffix) => {
                            const result = isSameName(fullNameExtracted, userFirstName, userMiddleName, userLastName, userSuffix);
                            expect(typeof result).toBe('boolean');
                        },
                    ),
                );
            });
            it('property testing isSameName -> boolean (seed 1)', () => {
                // Got TypeError: object is not iterable (cannot read property Symbol(Symbol.iterator))
                // when doing if (nicknames[name])
                fc.assert(
                    fc.property(
                        fc.string(),
                        fc.string(),
                        fc.option(fc.string()),
                        fc.string(),
                        fc.option(fc.string()),
                        (fullNameExtracted, userFirstName, userMiddleName, userLastName, userSuffix) => {
                            const result = isSameName(fullNameExtracted, userFirstName, userMiddleName, userLastName, userSuffix);
                            expect(typeof result).toBe('boolean');
                        },
                    ),
                    { seed: 203542789, path: '70:1:0:0:1:85:86:85:86:86', endOnFailure: true },
                );
            });
        });

        describe('ProfileHashTransformer', () => {
            /**
             * @typedef {import("../src/features/broker-protection/actions/extract.js").IdentifierType} IdentifierType
             */
            it('Should return the profile unchanged if profileUrl is not present', async () => {
                const profile = {
                    firstName: 'John',
                    lastName: 'Doe',
                };

                const generatedProfile = await new ProfileHashTransformer().transform(profile, {});
                expect(generatedProfile).toEqual(profile);
            });

            it('Should return the profile unchanged if identifierType is not set to hash', async () => {
                const profile = {
                    firstName: 'John',
                    lastName: 'Doe',
                };

                const params = {
                    profileUrl: {
                        identifierType: /** @type {IdentifierType} */ ('param'),
                    },
                };

                const generatedProfile = await new ProfileHashTransformer().transform(profile, params);
                expect(generatedProfile).toEqual(profile);
            });

            it('Should return a profile with a hash in the identifier if the identifierType is set to hash', async () => {
                const profile = {
                    firstName: 'John',
                    lastName: 'Doe',
                };

                const params = {
                    profileUrl: {
                        identifierType: /** @type {IdentifierType} */ ('hash'),
                    },
                };

                const generatedProfile = await new ProfileHashTransformer().transform(profile, params);
                expect(generatedProfile.identifier).toMatch(/^[0-9a-f]{40}$/);
            });

            describe('extras never churn an existing identifier', () => {
                /** A pre-extras profile, exactly as brokers produced it before extras existed. */
                const oldShape = {
                    name: 'John Smith',
                    alternativeNames: [],
                    age: '40',
                    addresses: [{ city: 'Chicago', state: 'IL' }],
                    phoneNumbers: [],
                    relatives: [],
                };

                const cases = {
                    'no extras anywhere': oldShape,
                    'extras at both levels': {
                        ...oldShape,
                        addresses: [{ city: 'Chicago', state: 'IL', extras: { street: '1 Main St', zip: '60602' } }],
                        extras: { county: 'Cook County' },
                    },
                    // Pre-extras, addressFull discarded street/zip, so several full addresses in one city
                    // collapsed to a single {city,state}. Both survive now, so the hash input must still
                    // collapse them or every such broker's identifier would churn.
                    'several addresses in one city': {
                        ...oldShape,
                        addresses: [
                            { city: 'Chicago', state: 'IL', extras: { street: '1 Main St', zip: '60602' } },
                            { city: 'Chicago', state: 'IL', extras: { street: '2 Oak Ave', zip: '60603' } },
                        ],
                    },
                };

                Object.entries(cases).forEach(([name, profile]) => {
                    it(`hashes to the pre-extras identifier: ${name}`, async () => {
                        const params = { profileUrl: { identifierType: /** @type {IdentifierType} */ ('hash') } };
                        const transformed = await new ProfileHashTransformer().transform(profile, params);
                        expect(transformed.identifier).toBe(await hashObject(oldShape));
                    });
                });
            });
        });

        describe('stringToList', () => {
            it('splits on an explicit separator', () => {
                expect(stringToList('Chicago IL | River Forest IL', '|')).toEqual(['Chicago IL', 'River Forest IL']);
                expect(stringToList('Chicago IL\nRiver Forest IL', '\n')).toEqual(['Chicago IL', 'River Forest IL']);
            });

            it('splits on the default separators when none is given', () => {
                expect(stringToList('Chicago IL • River Forest IL · Forest Park IL')).toEqual([
                    'Chicago IL',
                    'River Forest IL',
                    'Forest Park IL',
                ]);
            });
        });

        describe('Address Matching', () => {
            const userData = {
                names: [
                    {
                        firstName: 'John',
                        middleName: null,
                        lastName: 'Smith',
                    },
                ],
                userAge: '40',
                addresses: [
                    {
                        addressLine1: '123 Fake St',
                        city: 'Chicago',
                        state: 'IL',
                        zip: '60602',
                    },
                ],
            };
            describe('matchAddressFromAddressListCityState', () => {
                it('should match when city/state is present', () => {
                    expect(addressMatch(userData.addresses, [{ city: 'chicago', state: 'il' }])).toBe(true);
                });

                it('should not match when city/state is not present', () => {
                    expect(addressMatch(userData.addresses, [{ city: 'los angeles', state: 'ca' }])).toBe(false);
                });
            });
        });
    });

    describe('buildUrl', () => {
        const userData = {
            firstName: 'John',
            lastName: 'Smith',
            city: 'Chicago',
            state: 'IL',
            age: '24',
        };

        const userData2 = {
            firstName: 'John',
            lastName: 'Smith',
            city: 'West Montego',
            state: 'NY',
            age: '24',
        };

        it('should build url without params', () => {
            const result = replaceTemplatedUrl(
                {
                    id: 0,
                    url: 'https://example.com/optout',
                },
                userData,
            );
            expect(result).toEqual({ url: 'https://example.com/optout' });
        });

        it('should build url when given valid data from path segments', () => {
            const result = replaceTemplatedUrl(
                {
                    id: 0,
                    // eslint-disable-next-line no-template-curly-in-string
                    url: 'https://example.com/profile/${firstName}-${lastName}/a/b/c/search?state=${state}&city=${city|hyphenated}&fage=${age}',
                },
                userData,
            );
            expect(result).toEqual({ url: 'https://example.com/profile/John-Smith/a/b/c/search?state=il&city=Chicago&fage=24' });
        });

        it('should handle url encodings', () => {
            const result = replaceTemplatedUrl(
                {
                    id: 0,
                    url: 'https://example.com/name/$%7BfirstName%7Cdowncase%7D-$%7BlastName%7Cdowncase%7D/$%7Bcity%7Cdowncase%7D-$%7Bstate%7CstateFull%7Cdowncase%7D?age=$%7Bage%7D',
                },
                userData,
            );
            expect(result).toEqual({ url: 'https://example.com/name/john-smith/chicago-illinois?age=24' });
        });

        it('should build url when given valid data from path segments with modifiers path and url', () => {
            const result = replaceTemplatedUrl(
                {
                    id: 0,
                    // eslint-disable-next-line no-template-curly-in-string
                    url: 'https://example.com/profile/${firstName|downcase}-${lastName|downcase}/a/b/c/search?state=${state|downcase}&city=${city|downcase}&fage=${age}',
                },
                userData,
            );
            expect(result).toEqual({ url: 'https://example.com/profile/john-smith/a/b/c/search?state=il&city=chicago&fage=24' });
        });

        it('should build url when given valid data from url-search param segments', () => {
            const result = replaceTemplatedUrl(
                {
                    id: 0,
                    // eslint-disable-next-line no-template-curly-in-string
                    url: 'https://example.com/profile/a/b/c/search?name=${firstName}-${lastName}&other=foobar',
                },
                userData,
            );
            expect(result).toEqual({ url: 'https://example.com/profile/a/b/c/search?name=John-Smith&other=foobar' });
        });

        it('should build url when given valid data', () => {
            const result = replaceTemplatedUrl(
                {
                    id: 0,
                    // eslint-disable-next-line no-template-curly-in-string
                    url: 'https://example.com/profile/search?fname=${firstName}&lname=${lastName}&state=${state}&city=${city|hyphenated}&fage=${age}',
                },
                userData,
            );

            expect(result).toEqual({ url: 'https://example.com/profile/search?fname=John&lname=Smith&state=il&city=Chicago&fage=24' });
        });

        it('should build hyphenated url when given hyphenated city', () => {
            const result = replaceTemplatedUrl(
                {
                    id: 0,
                    // eslint-disable-next-line no-template-curly-in-string
                    url: 'https://example.com/profile/search?fname=${firstName}&lname=${lastName}&state=${state}&city=${city|hyphenated}&fage=${age}',
                },
                userData2,
            );

            expect(result).toEqual({ url: 'https://example.com/profile/search?fname=John&lname=Smith&state=ny&city=West-Montego&fage=24' });
        });

        it('should build downcased hyphenated url when given a downcased hyphenated city', () => {
            const result = replaceTemplatedUrl(
                {
                    // eslint-disable-next-line no-template-curly-in-string
                    url: 'https://example.com/profile/search?fname=${firstName}&lname=${lastName}&state=${state}&city=${city|downcase|hyphenated}&fage=${age}',
                },
                userData2,
            );

            expect(result).toEqual({ url: 'https://example.com/profile/search?fname=John&lname=Smith&state=ny&city=west-montego&fage=24' });
        });

        it('should build downcased hyphenated url when given a downcased hyphenated city in a different order', () => {
            const result = replaceTemplatedUrl(
                {
                    id: 0,
                    // eslint-disable-next-line no-template-curly-in-string
                    url: 'https://example.com/profile/search?fname=${firstName}&lname=${lastName}&state=${state}&city=${city|hyphenated|downcase}&fage=${age}',
                },
                userData2,
            );

            expect(result).toEqual({ url: 'https://example.com/profile/search?fname=John&lname=Smith&state=ny&city=west-montego&fage=24' });
        });

        it('should build downcased snakecase url when given a downcased snakecase city', () => {
            const result = replaceTemplatedUrl(
                {
                    id: 0,
                    // eslint-disable-next-line no-template-curly-in-string
                    url: 'https://example.com/profile/search?fname=${firstName}&lname=${lastName}&state=${state}&city=${city|snakecase|downcase}&fage=${age}',
                },
                userData2,
            );

            expect(result).toEqual({ url: 'https://example.com/profile/search?fname=John&lname=Smith&state=ny&city=west_montego&fage=24' });
        });

        it('should support value substitution via defaultIfEmpty:<value>', () => {
            const testCases = [
                {
                    // eslint-disable-next-line no-template-curly-in-string
                    input: 'https://example.com/a/${middleName|defaultIfEmpty:~}/b',
                    expected: 'https://example.com/a/~/b',
                    data: userData2,
                },
                {
                    // eslint-disable-next-line no-template-curly-in-string
                    input: 'https://example.com/a/${middleName|downcase|defaultIfEmpty:anything}/b',
                    expected: 'https://example.com/a/anything/b',
                    data: userData2,
                },
                {
                    // eslint-disable-next-line no-template-curly-in-string
                    input: 'https://example.com/a/${middleName|downcase|defaultIfEmpty:anything}/b',
                    expected: 'https://example.com/a/kittie/b',
                    data: { ...userData2, middleName: 'Kittie' },
                },
            ];
            for (const testCase of testCases) {
                const result = replaceTemplatedUrl(
                    {
                        id: 0,
                        url: testCase.input,
                    },
                    testCase.data,
                );
                expect(result).toEqual({ url: testCase.expected });
            }
        });

        it('should support value substitution via replaceWhitespace:<value>', () => {
            const testCases = [
                {
                    // eslint-disable-next-line no-template-curly-in-string
                    input: 'https://example.com/a/${firstName}/${lastName}/${city|replaceWhitespace: }',
                    expected: 'https://example.com/a/John/Smith/West%20Montego',
                    data: userData2,
                },
                {
                    // eslint-disable-next-line no-template-curly-in-string
                    input: 'https://example.com/a/${firstName}/${lastName}/${city|replaceWhitespace:}',
                    expected: 'https://example.com/a/John/Smith/WestMontego',
                    data: userData2,
                },
                {
                    // eslint-disable-next-line no-template-curly-in-string
                    input: 'https://example.com/a/${firstName}/${lastName}/${city|replaceWhitespace:+}',
                    expected: 'https://example.com/a/John/Smith/West+Montego',
                    data: userData2,
                },
                {
                    // eslint-disable-next-line no-template-curly-in-string
                    input: 'https://example.com/a/${firstName}/${lastName}/${city|replaceWhitespace:-}',
                    expected: 'https://example.com/a/John/Smith/West-Montego',
                    data: userData2,
                },
                {
                    // eslint-disable-next-line no-template-curly-in-string
                    input: 'https://example.com/a/${firstName}/${lastName}/${city|replaceWhitespace:anything}',
                    expected: 'https://example.com/a/John/Smith/WestanythingMontego',
                    data: userData2,
                },
            ];
            for (const testCase of testCases) {
                const result = replaceTemplatedUrl(
                    {
                        id: 0,
                        url: testCase.input,
                    },
                    testCase.data,
                );
                expect(result).toEqual({ url: testCase.expected });
            }
        });

        it('should serialize replaceWhitespace in query params (space as +, literal + as %2B)', () => {
            const testCases = [
                {
                    // eslint-disable-next-line no-template-curly-in-string
                    input: 'https://example.com/search?city=${city|replaceWhitespace: }',
                    expected: 'https://example.com/search?city=West+Montego',
                    data: userData2,
                },
                {
                    // Query parsing treats `+` as space; use encoded `${...|replaceWhitespace:+}` like path templates.
                    input: 'https://example.com/search?city=$%7Bcity%7CreplaceWhitespace%3A%2B%7D',
                    expected: 'https://example.com/search?city=West%2BMontego',
                    data: userData2,
                },
            ];
            for (const testCase of testCases) {
                const result = replaceTemplatedUrl(
                    {
                        id: 0,
                        url: testCase.input,
                    },
                    testCase.data,
                );
                expect(result).toEqual({ url: testCase.expected });
            }
        });

        it('should build hyphenated url when given hyphenated state', () => {
            const result = replaceTemplatedUrl(
                {
                    id: 0,
                    // eslint-disable-next-line no-template-curly-in-string
                    url: 'https://example.com/profile/search?fname=${firstName}&lname=${lastName}&state=${state|stateFull|hyphenated}&city=${city}&fage=${age}',
                },
                userData2,
            );

            expect(result).toEqual({
                url: 'https://example.com/profile/search?fname=John&lname=Smith&state=New-York&city=West+Montego&fage=24',
            });
        });

        it('should build url when given valid data and age range', () => {
            const result = replaceTemplatedUrl(
                {
                    id: 0,
                    // eslint-disable-next-line no-template-curly-in-string
                    url: 'https://example.com/profile/search?fname=${firstName}&lname=${lastName}&state=${state}&city=${city}&fage=${age|ageRange}',
                    ageRange: ['18-30', '31-40', '41-50'],
                },
                userData,
            );

            expect(result).toEqual({ url: 'https://example.com/profile/search?fname=John&lname=Smith&state=il&city=Chicago&fage=18-30' });
        });

        it('should error when given an invalid action', () => {
            const result = replaceTemplatedUrl(
                {
                    id: 0,
                    url: null,
                },
                userData,
            );

            expect(result).toEqual({ error: 'Error: No url provided.' });
        });

        it('should accept any inputs and not crash', () => {
            fc.assert(
                fc.property(
                    fc.oneof(
                        fc.anything(),
                        fc.record({
                            url: fc.anything(),
                        }),
                    ),
                    fc.oneof(fc.anything(), fc.dictionary(fc.string(), fc.oneof(fc.string(), fc.integer(), fc.boolean()))),
                    (action, userData) => {
                        const result = replaceTemplatedUrl(action, userData);
                        expect('url' in result || 'error' in result);
                        if ('error' in result) {
                            expect(typeof result.error).toEqual('string');
                        }
                        if ('url' in result) {
                            const url = new URL(result.url);
                            expect(url).toBeDefined();
                        }
                    },
                ),
            );
        });

        it('should template the url with random inputs and produce a valid URL', () => {
            fc.assert(
                fc.property(
                    fc.record({
                        url: fc.constant(
                            // eslint-disable-next-line no-template-curly-in-string
                            'https://example.com/profile/search?fname=${firstName}&lname=${lastName}&state=${state}&city=${city|hyphenated}&fage=${age}',
                        ),
                    }),
                    fc.record({
                        firstName: fc.string(),
                        lastName: fc.string(),
                        city: fc.string(),
                        state: fc.string(),
                        age: fc.oneof(fc.string(), fc.integer()),
                    }),
                    (action, userData) => {
                        const result = replaceTemplatedUrl(action, userData);
                        expect('url' in result || 'error' in result);
                        if ('url' in result) {
                            const url = new URL(result.url);
                            expect(url).toBeDefined();
                        }
                    },
                ),
            );
        });
        it('should test the regex replacer with random values', () => {
            const variable = fc.string().map((randomMiddle) => {
                return '${' + randomMiddle + '}';
            });

            const padded = variable.map((randomMiddle) => {
                return '--' + randomMiddle + '--';
            });

            fc.assert(
                fc.property(
                    padded,
                    fc.object(),
                    fc.dictionary(fc.string(), fc.oneof(fc.string(), fc.integer())),
                    (input, action, userData) => {
                        const output = processTemplateStringWithUserData(input, /** @type {any} */ (action), userData);
                        expect(typeof output).toEqual('string');
                    },
                ),
            );
        });
    });

    describe('navigate', () => {
        it('resolves url from dataSource when url is a key name', () => {
            /** @type {PirAction} */
            const action = {
                id: 'n1',
                actionType: 'navigate',
                dataSource: 'emailData',
                url: 'link',
            };
            const result = resolveUrlFromDataSource(action, { link: 'https://example.com/verify/abc' });
            expect(result instanceof SuccessResponse).toBe(true);
            expect(/** @type {SuccessResponse} */ (result).success.response.url).toBe('https://example.com/verify/abc');
        });

        it('delegates to buildUrl when url is already a full URL', () => {
            /** @type {PirAction} */
            const action = {
                id: 'n2',
                actionType: 'navigate',
                url: 'https://example.com/static',
                dataSource: 'emailData',
            };
            const result = resolveUrlFromDataSource(action, {});
            expect(result).toBe(null);
        });

        it('delegates to buildUrl when url is a non-http(s) absolute URL', () => {
            /** @type {PirAction} */
            const action = {
                id: 'n2a',
                actionType: 'navigate',
                url: 'ftp://example.com/static',
                dataSource: 'emailData',
            };
            const result = resolveUrlFromDataSource(action, {});
            expect(result).toBe(null);
        });

        it('delegates to buildUrl when dataSource is not set', () => {
            /** @type {PirAction} */
            const action = {
                id: 'n2b',
                actionType: 'navigate',
                url: 'link',
            };
            const result = resolveUrlFromDataSource(action, { link: 'https://example.com' });
            expect(result).toBe(null);
        });

        it('returns error when dataSource key is missing from userData', () => {
            /** @type {PirAction} */
            const action = {
                id: 'n3',
                actionType: 'navigate',
                dataSource: 'emailData',
                url: 'missing',
            };
            const result = resolveUrlFromDataSource(action, { link: 'https://example.com' });
            expect(result instanceof ErrorResponse).toBe(true);
        });

        it('returns error when dataSource value is not a valid url', () => {
            /** @type {PirAction} */
            const action = {
                id: 'n4',
                actionType: 'navigate',
                dataSource: 'emailData',
                url: 'link',
            };
            const result = resolveUrlFromDataSource(action, { link: 'not-a-url' });
            expect(result instanceof ErrorResponse).toBe(true);
        });

        it('returns error when dataSource value is a non-http(s) scheme', () => {
            /** @type {PirAction} */
            const action = {
                id: 'n5',
                actionType: 'navigate',
                dataSource: 'emailData',
                url: 'link',
            };
            const result = resolveUrlFromDataSource(action, { link: 'javascript:alert(1)' });
            expect(result instanceof ErrorResponse).toBe(true);
        });
    });

    describe('click', () => {
        it('should return the appropriate comparison function for a valid comparator', () => {
            const areEqual = getComparisonFunction('=');
            expect(areEqual(5, 5)).toBe(true);

            const areNotEqual = getComparisonFunction('!==');
            expect(areNotEqual(6, 5)).toBe(true);

            const isLessThan = getComparisonFunction('<');
            expect(isLessThan(5, 6)).toBe(true);

            const isLessThanOrEqualTo = getComparisonFunction('<=');
            expect(isLessThanOrEqualTo(6, 6)).toBe(true);

            const isMoreThan = getComparisonFunction('>');
            expect(isMoreThan(7, 6)).toBe(true);

            const isMoreThanOrEqualTo = getComparisonFunction('>=');
            expect(isMoreThanOrEqualTo(7, 7)).toBe(true);
        });

        it('should return an error for an invalid comparator', () => {
            expect(() => getComparisonFunction('!!')).toThrow();
        });
    });

    describe('fillForm', () => {
        describe('selectAddress', () => {
            const addresses = [
                { city: 'manassas', state: 'va', extras: { street: '14155 Walton Dr' } },
                { city: 'Livingston', state: 'TX' },
            ];

            it('returns the first address matching any user address, comparing city/state case-insensitively', () => {
                expect(selectAddress(addresses, [{ city: 'Manassas', state: 'VA' }])).toBe(addresses[0]);
                expect(selectAddress(addresses, [{ city: 'livingston', state: 'tx' }])).toBe(addresses[1]);
            });

            it('falls back to the first address when none match or there is no user profile', () => {
                expect(selectAddress(addresses, [{ city: 'Nowhere', state: 'ZZ' }])).toBe(addresses[0]);
                expect(selectAddress(addresses, undefined)).toBe(addresses[0]);
            });

            it('returns null for an empty or absent address list', () => {
                expect(selectAddress([], addresses)).toBeNull();
                expect(selectAddress(undefined, addresses)).toBeNull();
            });
        });

        describe('onFill', () => {
            const { window, Event } = globalThis;

            afterEach(() => {
                Object.assign(globalThis, { window, Event });
            });

            it('reports only the fields it filled, not an optional middle name it skipped', () => {
                const dom = new JSDOM('<form id="f"><input id="first"><input id="middle" value="Q"><input id="last"></form>');
                globalThis.window = dom.window;
                globalThis.Event = dom.window.Event;
                const doc = dom.window.document;
                const onFill = jasmine.createSpy('onFill');
                const action = {
                    id: 'f',
                    actionType: 'fillForm',
                    selector: '#f',
                    elements: [
                        { type: 'firstName', selector: '#first' },
                        { type: 'middleName', selector: '#middle' },
                        { type: 'lastName', selector: '#last' },
                    ],
                };

                const response = fillForm(action, { firstName: 'Ann', middleName: '', lastName: 'Lee' }, doc, null, onFill);

                expect('success' in response).toBe(true);
                expect(onFill.calls.allArgs()).toEqual([[doc.getElementById('first')], [doc.getElementById('last')]]);
            });
        });
    });
});

describe('generators', () => {
    describe('generateRandomPhoneNumber', () => {
        it('generates a string of integers of an appropriate size', () => {
            const phoneNumber = generatePhoneNumber();

            expect(typeof phoneNumber).toEqual('string');
            expect(phoneNumber.length).toBe(10);
            expect(phoneNumber).toMatch(/^\d{10}$/);
        });
    });
    describe('generateZipCode', () => {
        it('generates a string of integers of an appropriate size', () => {
            const zipCode = generateZipCode();

            expect(typeof zipCode).toEqual('string');
            expect(zipCode.length).toBe(5);
            expect(zipCode).toMatch(/^\d{5}$/);
        });
    });
    describe('generateStreetAddress', () => {
        it('generates a string of integers of an appropriate size', () => {
            Array.from({ length: 30 }).forEach(() => {
                const streetAddress = generateStreetAddress();
                expect(typeof streetAddress).toEqual('string');
                expect(streetAddress).toMatch(/^\d+ [A-Za-z]+(?: [A-Za-z]+)?$/);
            });
        });
    });
    describe('generateDateOfBirth', () => {
        /**
         * @param {string} dob - `YYYY-MM-DD`
         * @param {Date} on
         * @return {number}
         */
        function ageOn(dob, on) {
            const [year, month, day] = dob.split('-').map(Number);
            const birthdayThatYear = new Date(on.getFullYear(), month - 1, day);
            return on.getFullYear() - year - (on < birthdayThatYear ? 1 : 0);
        }

        // A leap day, the day before one, and an ordinary day
        const days = [new Date(2028, 1, 29), new Date(2028, 1, 28), new Date(2026, 6, 28)];

        it('generates a date of birth for someone of exactly that age', () => {
            days.forEach((today) => {
                [0, 18, 41, 99].forEach((age) => {
                    // Enough draws to cover the whole year the date can be picked from
                    Array.from({ length: 365 }).forEach(() => {
                        const dob = generateDateOfBirth(age, today);
                        expect(dob).toMatch(/^\d{4}-\d{2}-\d{2}$/);
                        expect(ageOn(dob, today)).toBe(age);
                    });
                });
            });
        });
    });
    describe('formatDateOfBirth', () => {
        it('fills each token from the date', () => {
            /** @type {[string, string][]} */
            const cases = [
                ['YYYY', '1975'],
                ['YY', '75'],
                ['MMMM', 'March'],
                ['MMM', 'Mar'],
                ['MM', '03'],
                ['M', '3'],
                ['DD', '07'],
                ['D', '7'],
            ];
            cases.forEach(([format, expected]) => {
                expect(formatDateOfBirth('1975-03-07', format)).toBe(expected);
            });
        });

        it('keeps anything that is not a token as a literal', () => {
            expect(formatDateOfBirth('1975-03-07', 'MM/DD/YYYY')).toBe('03/07/1975');
            expect(formatDateOfBirth('1975-03-07', 'D.M.YY')).toBe('7.3.75');
            expect(formatDateOfBirth('1975-03-07', 'MMMM D, YYYY')).toBe('March 7, 1975');
        });

        it('defaults to the format a date input expects', () => {
            expect(formatDateOfBirth('1975-03-07')).toBe('1975-03-07');
        });

        it('reads a date of birth in the local timezone', () => {
            // `new Date('1975-01-01')` would be UTC midnight, which is the last day of 1974 in any
            // timezone behind UTC.
            expect(formatDateOfBirth('1975-01-01', 'YYYY-MM-DD')).toBe('1975-01-01');
            expect(formatDateOfBirth('1975-12-31', 'YYYY-MM-DD')).toBe('1975-12-31');
        });
    });
});

describe('captcha-services', () => {
    describe('utils', () => {
        describe('isElementType', () => {
            it('should return true for single valid element type', () => {
                const type = 'img';
                const element = /** @type {HTMLElement} */ ({ tagName: type });
                expect(isElementType(element, type)).toBe(true);
            });

            it('should return true for multiple valid element types', () => {
                const validElementTypes = ['input', 'textarea', 'img', 'svg'];
                const type = 'svg';
                const element = /** @type {HTMLElement} */ ({ tagName: type });
                expect(isElementType(element, validElementTypes)).toBe(true);
            });

            it('should return false for invalid element types', () => {
                const validElementTypes = ['input', 'textarea', 'img', 'svg'];
                const type = 'div';
                const element = /** @type {HTMLElement} */ ({ tagName: type });
                expect(isElementType(element, validElementTypes)).toBe(false);
            });
        });
    });
});

describe('utils', () => {
    describe('generateRandomInt', () => {
        it('generates an integers between the min and max values', () => {
            fc.assert(
                fc.property(fc.integer(), fc.integer(), (a, b) => {
                    const min = Math.min(a, b);
                    const max = Math.max(a, b);

                    const result = generateRandomInt(min, max);

                    return Number.isInteger(result) && result >= min && result <= max;
                }),
            );
        });
    });

    describe('generateIdFromProfile', () => {
        it('generates a hash from a profile', async () => {
            const profile = {
                firstName: 'John',
                lastName: 'Doe',
            };

            const result = await hashObject(profile);

            expect(typeof result).toEqual('string');
            expect(result.length).toBe(40);
            expect(result).toMatch(/^[0-9a-f]{40}$/);
        });

        it('generates a stable hash from a profile', async () => {
            const profile = {
                firstName: 'John',
                lastName: 'Doe',
            };

            const originalResult = await hashObject(profile);

            profile.middleName = 'David';

            const updatedResult = await hashObject(profile);
            expect(originalResult).not.toEqual(updatedResult);

            delete profile.middleName;

            const finalResult = await hashObject(profile);
            expect(finalResult).toEqual(originalResult);
        });
    });

    describe('sortAddressesByStateAndCity', () => {
        it('sorts addresses by state and city', () => {
            const addresses = [
                {
                    city: 'Houston',
                    state: 'TX',
                },
                {
                    city: 'Ontario',
                    state: 'CA',
                },
                {
                    city: 'Dallas',
                    state: 'TX',
                },
            ];

            const result = sortAddressesByStateAndCity(addresses);

            expect(result).toEqual([
                {
                    city: 'Ontario',
                    state: 'CA',
                },
                {
                    city: 'Dallas',
                    state: 'TX',
                },
                {
                    city: 'Houston',
                    state: 'TX',
                },
            ]);
        });
    });
});
