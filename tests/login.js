const { Builder, By, until } = require('selenium-webdriver');
const assert = require('assert');
const chrome = require('selenium-webdriver/chrome');

describe('Login Test', function () {
    let driver;

    before(async function () {
        const options = new chrome.Options();
        options.addArguments('--incognito');
        options.setUserPreferences({
            'credentials_enable_service': false,
            'profile.password_manager_enabled': false,
            'profile.password_manager_leak_detection': false
        });

        driver = await new Builder()
            .forBrowser('chrome')
            .setChromeOptions(options)
            .build();
    });

    beforeEach(async function () {
        await driver.get('https://katalon-demo-cura.herokuapp.com/profile.php#login');
        await driver.wait(until.elementLocated(By.id('txt-username')), 5000);
    });

    afterEach(async function () {
        console.log("Test completed");
        await driver.manage().deleteAllCookies();
    });

    after(async function () {
        console.log('All tests completed');
        await driver.quit();
    });

    it("Login dengan username dan password yang valid", async function () {
        await driver.findElement(By.id('txt-username')).sendKeys('John Doe');
        await driver.findElement(By.id('txt-password')).sendKeys('ThisIsNotAPassword');
        await driver.findElement(By.id('btn-login')).click();

        await driver.wait(until.urlContains('appointment'), 5000);

        const url = await driver.getCurrentUrl();
        assert.ok(url.includes('appointment'), 'User should be redirected to appointment page after successful login');
    });

    it("Login dengan username salah", async function () {
        await driver.findElement(By.id("txt-username")).sendKeys("user_salah");
        await driver.findElement(By.id("txt-password")).sendKeys("ThisIsNotAPassword");
        await driver.findElement(By.id("btn-login")).click();

        const error = await driver.wait(until.elementLocated(By.css(".text-danger")), 10000);

        const url = await driver.getCurrentUrl();
        assert.ok(url.includes("profile.php"));

        assert.ok((await error.getText()).includes("Login failed"));
    });
});
