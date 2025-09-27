@echo off
REM Splunk App Packaging Script (Windows Batch Version)

set APP_NAME=mce-funnel
set VERSION=1.0.64
set PACKAGE_NAME=%APP_NAME%-%VERSION%.spl

echo ========================================
echo   Splunk Funnel Chart App Packager
echo ========================================
echo.

REM Create dist directory
if not exist "dist" mkdir dist

REM Check if stage directory exists
if not exist "stage" (
    echo ERROR: stage directory not found
    echo Please run 'yarn workspace @mcesystems/mce-splunk-funnel run build' first
    pause
    exit /b 1
)

echo Building Splunk app package...
echo Source: stage\
echo Output: dist\%PACKAGE_NAME%
echo.

REM Create temporary directory with proper app structure
if exist "temp-package" rmdir /s /q temp-package
mkdir temp-package
mkdir temp-package\%APP_NAME%

REM Copy all files to the app directory
xcopy stage\* temp-package\%APP_NAME%\ /s /e /q

REM Create tar.gz from the temp directory
cd temp-package
tar czf ..\dist\%PACKAGE_NAME% *
cd ..

REM Clean up temp directory
rmdir /s /q temp-package

if exist "dist\%PACKAGE_NAME%" (
    echo.
    echo SUCCESS: Created Splunk app package!
    echo.
    echo Package Details:
    echo   Name: %PACKAGE_NAME%
    echo   Path: dist\%PACKAGE_NAME%
    echo.
    echo Installation Instructions:
    echo   1. Log into Splunk Enterprise as admin
    echo   2. Go to Apps ^> Manage Apps
    echo   3. Click 'Install app from file'
    echo   4. Upload: %PACKAGE_NAME%
    echo   5. Restart Splunk when prompted
    echo.
) else (
    echo ERROR: Failed to create package
)

REM pause
