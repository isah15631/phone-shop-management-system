@echo off
SET JAVA_HOME=C:\Progra~1\Java\jdk-21.0.12
cd backend
call mvnw.cmd package -DskipTests
